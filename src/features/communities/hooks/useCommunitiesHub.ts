import { useState, useEffect, useRef } from 'react';
import { useAuthContext } from '../../../core/context/AuthContext.tsx';
import { useLocale } from '../../../core/context/LocaleContext.tsx';
import { useToast } from '../../../core/context/ToastContext.tsx';
import { globalCommunitiesService } from '../../../core/services/globalCommunitiesService.ts';
import { communitiesService } from '../services/communitiesService.ts';
import { CommunityEntity } from '../../../core/types/community.types.ts';
import { CommunityTemplate } from '../types/communities.types.ts';

export type CommunitiesViewState = 'list' | 'select_type' | 'create_form';

export const useCommunitiesHub = () => {
  const { user } = useAuthContext();
  const { t } = useLocale();
  const { showToast } = useToast();

  const isMountedRef = useRef<boolean>(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [viewState, setViewState] = useState<CommunitiesViewState>('list');
  const [selectedTemplate, setSelectedTemplate] = useState<CommunityTemplate | null>(null);
  const [userCommunities, setUserCommunities] = useState<CommunityEntity[]>([]);
  const [suggestedCommunities, setSuggestedCommunities] = useState<CommunityEntity[]>([]);

  // 1. Realtime listener for all public suggested communities
  useEffect(() => {
    const unsubscribe = globalCommunitiesService.listenToAllCommunities((all) => {
      if (isMountedRef.current) {
        setSuggestedCommunities(all);
      }
    });

    return () => unsubscribe();
  }, []);

  // 2. Realtime listener for user's communities in "منتدياتي"
  useEffect(() => {
    if (!user) {
      if (isMountedRef.current) {
        setUserCommunities([]);
      }
      return;
    }

    const unsubComms = communitiesService.listenToUserCommunities(user.uid, (communities) => {
      if (isMountedRef.current) {
        setUserCommunities(communities);
      }
    });

    return () => {
      unsubComms();
    };
  }, [user]);

  const startCreate = () => {
    setViewState('select_type');
  };

  const selectTemplate = (template: CommunityTemplate) => {
    setSelectedTemplate(template);
    setViewState('create_form');
  };

  const cancelCreation = () => {
    setViewState('list');
    setSelectedTemplate(null);
  };

  const backToTypeSelect = () => {
    setViewState('select_type');
  };

  const handleCreationSuccess = (_createdCommunity: CommunityEntity) => {
    setViewState('list');
    setSelectedTemplate(null);
    showToast(t.createCommunitySuccess);
  };

  return {
    viewState,
    selectedTemplate,
    userCommunities,
    suggestedCommunities,
    startCreate,
    selectTemplate,
    cancelCreation,
    backToTypeSelect,
    handleCreationSuccess,
  };
};
