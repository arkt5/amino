import { useState, useEffect, useRef } from 'react';
import { useAuthContext } from '../context/AuthContext.tsx';
import {
  permissionsService,
  CommunityRole,
  CommunityPermissions,
} from '../services/permissionsService.ts';

interface UseCommunityPermissionsResult {
  role: CommunityRole;
  permissions: CommunityPermissions;
  loading: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
}

const DEFAULT_PERMISSIONS: CommunityPermissions = {
  canEditCommunity: false,
  canEditGuidelines: false,
  canManageRoles: false,
  canKickMembers: false,
  canDeleteContent: false,
  canLeaveCommunity: true,
};

export const useCommunityPermissions = (communityId?: string): UseCommunityPermissionsResult => {
  const { user } = useAuthContext();
  const [role, setRole] = useState<CommunityRole>('member');
  const [permissions, setPermissions] = useState<CommunityPermissions>(DEFAULT_PERMISSIONS);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const fetchPermissions = async () => {
    if (!communityId || !user?.uid) {
      setRole('member');
      setPermissions(DEFAULT_PERMISSIONS);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const userRole = await permissionsService.getUserRole(communityId, user.uid);
      const perms = permissionsService.getRolePermissions(userRole);
      if (!isMountedRef.current) return;
      setRole(userRole);
      setPermissions(perms);
    } catch (err) {
      console.warn('[useCommunityPermissions] Failed to fetch permissions:', err);
      if (!isMountedRef.current) return;
      setError(err instanceof Error ? err : new Error('Failed to fetch permissions'));
      setRole('member');
      setPermissions(DEFAULT_PERMISSIONS);
    } finally {
      if (isMountedRef.current) setLoading(false);
    }
  };

  useEffect(() => {
    fetchPermissions();
  }, [communityId, user?.uid]);

  return {
    role,
    permissions,
    loading,
    error,
    refresh: fetchPermissions,
  };
};
