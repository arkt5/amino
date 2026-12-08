/**
 * Copies text to the clipboard, falling back to a hidden textarea +
 * execCommand('copy') where the async Clipboard API isn't available
 * (non-secure context, older browser). Returns whether it succeeded —
 * callers choose their own success/error toast copy.
 */
export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const successful = document.execCommand('copy');
    document.body.removeChild(textarea);
    return successful;
  } catch {
    return false;
  }
};
