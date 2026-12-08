import { useState, useEffect, useRef } from 'react';
import { UserProfileData } from '../types/profile.types.ts';
import { profileService } from '../services/profileService.ts';
import { mediaService, MediaValidationError } from '../../../core/services/mediaService.ts';
import { useToast } from '../../../core/context/ToastContext.tsx';

export type IdCheckStatus = 'idle' | 'checking' | 'available' | 'taken' | 'invalid' | 'short';
export type EditingFieldType = 'username' | 'aminoId' | 'bio' | null;

export const useEditProfile = (
  profile: UserProfileData,
  onBack: () => void,
  onProfileUpdated: (updated: UserProfileData) => void
) => {
  const isMountedRef = useRef<boolean>(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [username, setUsername] = useState(profile.username || '');
  const [aminoId, setAminoId] = useState(profile.aminoId || '');
  const [bio, setBio] = useState(profile.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl || '');

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [saving, setSaving] = useState(false);
  const { showToastKey } = useToast();

  // Active full-screen field editing state ('username' | 'aminoId' | 'bio' | null)
  const [editingField, setEditingField] = useState<EditingFieldType>(null);
  const [tempInputValue, setTempInputValue] = useState('');
  const [idCheckStatus, setIdCheckStatus] = useState<IdCheckStatus>('idle');

  // Debounced real-time uniqueness validation for aminoId
  useEffect(() => {
    if (editingField !== 'aminoId') return;

    const clean = tempInputValue.trim().toLowerCase().replace(/^@/, '');

    if (!clean) {
      if (isMountedRef.current) setIdCheckStatus('idle');
      return;
    }

    if (clean.length < 3) {
      if (isMountedRef.current) setIdCheckStatus('short');
      return;
    }

    if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(clean)) {
      if (isMountedRef.current) setIdCheckStatus('invalid');
      return;
    }

    // If unchanged from current user's aminoId, it's always valid
    if (clean === (profile.aminoId || '').toLowerCase().replace(/^@/, '')) {
      if (isMountedRef.current) setIdCheckStatus('available');
      return;
    }

    if (isMountedRef.current) setIdCheckStatus('checking');
    const timer = setTimeout(async () => {
      try {
        const isTaken = await profileService.isAminoIdTaken(clean, profile.id);
        if (isMountedRef.current) {
          setIdCheckStatus(isTaken ? 'taken' : 'available');
        }
      } catch {
        if (isMountedRef.current) {
          setIdCheckStatus('idle');
        }
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [tempInputValue, editingField, profile.aminoId, profile.id]);

  const handleOpenFieldEdit = (field: 'username' | 'aminoId' | 'bio') => {
    setEditingField(field);
    if (field === 'username') setTempInputValue(username);
    if (field === 'aminoId') {
      setTempInputValue(aminoId.replace(/^@/, ''));
      setIdCheckStatus('idle');
    }
    if (field === 'bio') setTempInputValue(bio);
  };

  const handleSaveFieldEdit = async () => {
    if (!editingField) return;

    const trimmed = tempInputValue.trim();

    if (editingField === 'aminoId') {
      const clean = trimmed.toLowerCase().replace(/^@/, '');
      if (clean.length < 3) {
        if (isMountedRef.current) setIdCheckStatus('short');
        return;
      }
      if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(clean)) {
        if (isMountedRef.current) setIdCheckStatus('invalid');
        return;
      }

      // Re-verify uniqueness on confirm
      if (clean !== (profile.aminoId || '').toLowerCase().replace(/^@/, '')) {
        const isTaken = await profileService.isAminoIdTaken(clean, profile.id);
        if (isTaken) {
          if (isMountedRef.current) setIdCheckStatus('taken');
          return;
        }
      }

      if (isMountedRef.current) {
        setAminoId(clean);
        setEditingField(null);
      }
      return;
    }

    if (isMountedRef.current) {
      if (editingField === 'username') setUsername(trimmed || profile.username);
      if (editingField === 'bio') setBio(tempInputValue);
      setEditingField(null);
    }
  };

  /** Uploads a new avatar and saves it to the profile straight away (independent of "save all"). */
  const uploadAvatar = async (file: File) => {
    if (isMountedRef.current) setUploadingAvatar(true);
    try {
      const uploadedUrl = await mediaService.uploadImage(file, 'avatars');
      await profileService.updateProfile(profile.id, { avatarUrl: uploadedUrl });
      if (isMountedRef.current) setAvatarUrl(uploadedUrl);
      onProfileUpdated({ ...profile, avatarUrl: uploadedUrl });
      showToastKey('avatarUpdated', 'success');
    } catch (err: unknown) {
      console.error('Failed to upload avatar:', err);
      showToastKey(err instanceof MediaValidationError ? err.translationKey : 'avatarUploadError', 'error');
    } finally {
      if (isMountedRef.current) setUploadingAvatar(false);
    }
  };

  const handleSaveAll = async () => {
    if (isMountedRef.current) setSaving(true);
    try {
      const cleanAminoId = aminoId.trim() ? aminoId.trim().replace(/^@/, '').toLowerCase() : profile.aminoId;
      
      const updateResult = await profileService.updateProfile(profile.id, {
        username: username.trim() || profile.username,
        aminoId: cleanAminoId,
        bio: bio,
        avatarUrl: avatarUrl,
      });

      if (!updateResult.success) {
        if (updateResult.error === 'TAKEN') {
          showToastKey('handleAlreadyTaken', 'error');
        } else if (updateResult.error === 'INVALID') {
          showToastKey('handleInvalid', 'error');
        } else {
          showToastKey('errorOccurred', 'error');
        }
        return;
      }

      const updatedData: UserProfileData = {
        ...profile,
        username: username.trim() || profile.username,
        aminoId: cleanAminoId,
        bio: bio,
        avatarUrl: avatarUrl,
      };

      onProfileUpdated(updatedData);
      showToastKey('profileUpdatedSuccess', 'success');
      setTimeout(() => {
        onBack();
      }, 800);
    } catch (err) {
      console.error('Failed to save profile changes:', err);
      showToastKey('errorOccurred', 'error');
    } finally {
      if (isMountedRef.current) {
        setSaving(false);
      }
    }
  };

  return {
    username,
    setUsername,
    aminoId,
    setAminoId,
    bio,
    setBio,
    avatarUrl,
    uploadingAvatar,
    uploadAvatar,
    saving,
    editingField,
    setEditingField,
    tempInputValue,
    setTempInputValue,
    idCheckStatus,
    setIdCheckStatus,
    handleOpenFieldEdit,
    handleSaveFieldEdit,
    handleSaveAll,
  };
};
