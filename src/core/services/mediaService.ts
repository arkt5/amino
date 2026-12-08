/**
 * Media Service (Cloudinary Direct Unsigned Uploads)
 * 
 * Central media handling service for uploading images, audio, and media files.
 * Uses Unsigned Upload Preset exclusively. No API Keys or Secrets in client code.
 * Strict size and MIME validation before upload.
 */

export interface MediaUploadResult {
  url: string;
  secure_url: string;
  public_id: string;
  format?: string;
  bytes?: number;
  resource_type?: 'image' | 'video' | 'raw' | 'auto';
  created_at?: string;
}

export interface UploadOptions {
  resourceType?: 'image' | 'video' | 'raw' | 'auto';
  folder?: string;
}

/** يُرمى عند استخدام الرفع بلا ضبط حساب Cloudinary — رسالة واضحة للمطوّر/المستضيف. */
export class CloudinaryNotConfiguredError extends Error {
  constructor() {
    super(
      'Cloudinary غير مضبوط لهذه النسخة. اضبط VITE_CLOUDINARY_CLOUD_NAME و' +
        'VITE_CLOUDINARY_UPLOAD_PRESET (.env.example) قبل استخدام رفع الوسائط.'
    );
    this.name = 'CloudinaryNotConfiguredError';
  }
}

/**
 * دالة نقية قابلة للاختبار بمعزل تام — تحسم تهيئة Cloudinary من متغيرات بيئة
 * مُمرَّرة صراحة، لا من `import.meta.env` مباشرة (غير متاح خارج Vite، فلا يمكن
 * اختبار هذه الدالة بـnode:test بدونها). **لا قيمة احتياطية لحساب مشترك سابق**
 * — إصلاح لثغرة حقيقية: النسخة السابقة كانت تستخدم حساب التطوير الأصلي بصمت
 * عند غياب المتغيرات، فتُرسل أي نسخة مستضافة جديدة لم تُهيَّأ بعد وسائط مستخدميها
 * فعلياً لحساب غريب عنها دون أي تنبيه (انظر P1.4/P5.4).
 */
export function resolveCloudinaryConfig(
  env: Record<string, string | undefined> | undefined
): { cloudName: string; uploadPreset: string } {
  const cloudName = env?.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = env?.VITE_CLOUDINARY_UPLOAD_PRESET;
  if (!cloudName || !uploadPreset) {
    throw new CloudinaryNotConfiguredError();
  }
  return { cloudName, uploadPreset };
}

// Limits & Allowed formats
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_AUDIO_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
];

export const ALLOWED_AUDIO_TYPES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/m4a',
  'audio/x-m4a',
  'audio/mp4',
  'audio/webm',
  'audio/ogg',
];

export class MediaValidationError extends Error {
  public translationKey: 'mediaTypeNotAllowed' | 'mediaTooLarge' | 'mediaAudioTypeNotAllowed' | 'mediaAudioTooLarge';

  constructor(key: 'mediaTypeNotAllowed' | 'mediaTooLarge' | 'mediaAudioTypeNotAllowed' | 'mediaAudioTooLarge', message?: string) {
    super(message || key);
    this.name = 'MediaValidationError';
    this.translationKey = key;
  }
}

export const mediaService = {
  /**
   * Validates image format and size
   */
  validateImage(file: File | Blob): void {
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      throw new MediaValidationError('mediaTooLarge');
    }

    if (file.type && !ALLOWED_IMAGE_TYPES.includes(file.type.toLowerCase())) {
      throw new MediaValidationError('mediaTypeNotAllowed');
    }
  },

  /**
   * Validates audio format and size. Compares only the base MIME type (the
   * part before any `;`) — `MediaRecorder`-produced blobs report a codec
   * suffix in their `type` (e.g. `audio/webm;codecs=opus`) that a plain
   * `ALLOWED_AUDIO_TYPES.includes()` on the full string would never match,
   * rejecting legitimately-recorded audio as "unsupported type".
   */
  validateAudio(file: File | Blob): void {
    if (file.size > MAX_AUDIO_SIZE_BYTES) {
      throw new MediaValidationError('mediaAudioTooLarge');
    }

    const baseType = file.type.split(';')[0].trim().toLowerCase();
    if (baseType && !ALLOWED_AUDIO_TYPES.includes(baseType)) {
      throw new MediaValidationError('mediaAudioTypeNotAllowed');
    }
  },

  /**
   * Upload a File or Blob directly to Cloudinary using Unsigned Preset
   * @param file File or Blob to upload
   * @param options Optional resource type and folder destination
   */
  async uploadMedia(file: File | Blob, options: UploadOptions = {}): Promise<MediaUploadResult> {
    // يُحسم وقت الاستدعاء الفعلي فقط — لا عند تحميل الوحدة/التطبيق، فلا يفشل
    // استيراد التطبيق كله لمجرد غياب إعداد Cloudinary إن كان الرفع غير مستخدم
    // بهذه الجلسة أصلاً.
    const { cloudName, uploadPreset } = resolveCloudinaryConfig(
      (import.meta as unknown as { env?: Record<string, string | undefined> }).env
    );
    const resourceType = options.resourceType || 'auto';
    const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', uploadPreset);

    if (options.folder) {
      formData.append('folder', options.folder);
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      let errorMessage = `Upload failed with status ${response.status}`;
      try {
        const errorData = await response.json();
        if (errorData.error && errorData.error.message) {
          errorMessage = errorData.error.message;
        }
      } catch {
        // use default error message
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();
    return {
      url: data.url,
      secure_url: data.secure_url || data.url,
      public_id: data.public_id,
      format: data.format,
      bytes: data.bytes,
      resource_type: data.resource_type,
      created_at: data.created_at,
    };
  },

  /**
   * Convenience method to upload an image with strict validation
   */
  async uploadImage(file: File | Blob, folder: string = 'avatars'): Promise<string> {
    this.validateImage(file);
    const result = await this.uploadMedia(file, {
      resourceType: 'image',
      folder,
    });
    return result.secure_url;
  },

  /**
   * Convenience method to upload an audio file with strict validation
   */
  async uploadAudio(file: File | Blob, folder: string = 'voice_notes'): Promise<string> {
    this.validateAudio(file);
    const result = await this.uploadMedia(file, {
      resourceType: 'video', // Cloudinary handles audio files under video/raw
      folder,
    });
    return result.secure_url;
  },
};
