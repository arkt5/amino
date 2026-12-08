import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useToast } from '../../../core/context/ToastContext.tsx';
import { communitiesService } from '../services/communitiesService.ts';
import { permissionsService, CommunityRole, CommunityPermissions } from '../../../core/services/permissionsService.ts';
import { CommunityEntity } from '../../../core/types/community.types.ts';

export const useUserCommunities = () => {
  const { user } = useAuthContext();
  const { t } = useLocale();
  const { showToastKey } = useToast();

  const isMountedRef = useRef<boolean>(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [communities, setCommunities] = useState<CommunityEntity[]>([]);
  const [rolesMap, setRolesMap] = useState<Record<string, CommunityRole>>({});
  const [permissionsMap, setPermissionsMap] = useState<Record<string, CommunityPermissions>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [communityToLeave, setCommunityToLeave] = useState<CommunityEntity | null>(null);
  const [isLeaving, setIsLeaving] = useState<boolean>(false);

  const [reloadCounter, setReloadCounter] = useState<number>(0);

  const refetch = useCallback(() => {
    if (isMountedRef.current) {
      setLoading(true);
      setError(null);
      setReloadCounter((prev) => prev + 1);
    }
  }, []);

  useEffect(() => {
    if (!user?.uid) {
      if (isMountedRef.current) {
        setCommunities([]);
        setRolesMap({});
        setPermissionsMap({});
        setLoading(false);
      }
      return;
    }

    if (isMountedRef.current) {
      setLoading(true);
      setError(null);
    }

    const unsubscribe = communitiesService.listenToUserCommunities(
      user.uid,
      async (userCommunities: CommunityEntity[]) => {
        try {
          if (isMountedRef.current) {
            setCommunities(userCommunities);
          }

          if (userCommunities.length > 0) {
            const roles = await permissionsService.getUserRoles(
              userCommunities.map((c: CommunityEntity) => ({ id: c.id, createdBy: c.createdBy })),
              user.uid
            );
            const perms: Record<string, CommunityPermissions> = {};
            userCommunities.forEach((c) => {
              const role = roles[c.id] || (c.createdBy === user.uid ? 'owner' : 'member');
              perms[c.id] = permissionsService.getRolePermissions(role);
            });

            if (isMountedRef.current) {
              setRolesMap(roles);
              setPermissionsMap(perms);
            }
          } else {
            if (isMountedRef.current) {
              setRolesMap({});
              setPermissionsMap({});
            }
          }

          if (isMountedRef.current) {
            setLoading(false);
            setError(null);
          }
        } catch (err) {
          console.error('[useUserCommunities] Error resolving communities:', err);
          if (isMountedRef.current) {
            setError(t.communityLoadError);
            setLoading(false);
          }
        }
      }
    );

    return () => {
      unsubscribe();
    };
  }, [user?.uid, t.communityLoadError, reloadCounter]);

  const leaveCommunity = async (targetCommunity?: CommunityEntity | null) => {
    const comm = targetCommunity || communityToLeave;
    if (!user?.uid || !comm) return false;

    if (isMountedRef.current) {
      setIsLeaving(true);
    }

    try {
      const success = await communitiesService.leaveCommunity(user.uid, comm.id);
      if (success) {
        showToastKey('communityLeftSuccess', 'success');
        if (isMountedRef.current) {
          setCommunityToLeave(null);
        }
        return true;
      } else {
        showToastKey('communityLoadError', 'error');
        return false;
      }
    } catch (err) {
      console.error('[useUserCommunities] Failed to leave community:', err);
      showToastKey('communityLoadError', 'error');
      return false;
    } finally {
      if (isMountedRef.current) {
        setIsLeaving(false);
      }
    }
  };

  return {
    communities,
    rolesMap,
    permissionsMap,
    loading,
    error,
    communityToLeave,
    setCommunityToLeave,
    isLeaving,
    leaveCommunity,
    refetch,
  };
};
