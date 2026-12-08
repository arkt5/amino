import { useState } from 'react';
import { authService } from '../../../core/services/authService.ts';
import { AuthProviderKind } from '../../../core/types/auth.types.ts';

/**
 * Returns the current user's sign-in provider ('password' | 'google' | null),
 * read once — it doesn't change while a settings screen is open.
 */
export const useAuthProvider = (): AuthProviderKind | null => {
  const [provider] = useState<AuthProviderKind | null>(() => authService.getAuthProvider());
  return provider;
};
