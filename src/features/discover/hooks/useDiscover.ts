import { useState, useEffect, useCallback } from 'react';
import { discoverService } from '../services/discoverService.ts';
import { CommunitySectionData } from '../types/discover.types.ts';
import { useCommunityFilter } from '../../../core/context/CommunityFilterContext.tsx';

export const useDiscover = () => {
  const { communityType } = useCommunityFilter();
  const [sections, setSections] = useState<CommunitySectionData[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isCommunityTypeModalOpen, setIsCommunityTypeModalOpen] = useState<boolean>(false);

  const fetchSections = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await discoverService.getSections(communityType, searchQuery);
      setSections(data);
    } catch (err) {
      console.error('Failed to load discover sections:', err);
      setError('Failed to load discover sections');
    } finally {
      setLoading(false);
    }
  }, [communityType, searchQuery]);

  useEffect(() => {
    let isMounted = true;

    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await discoverService.getSections(communityType, searchQuery);
        if (isMounted) {
          setSections(data);
        }
      } catch (err) {
        console.error('Failed to load discover sections:', err);
        if (isMounted) {
          setError('Failed to load discover sections');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    run();

    return () => {
      isMounted = false;
    };
  }, [communityType, searchQuery]);

  return {
    sections,
    searchQuery,
    setSearchQuery,
    loading,
    error,
    refetch: fetchSections,
    isCommunityTypeModalOpen,
    openCommunityTypeModal: () => setIsCommunityTypeModalOpen(true),
    closeCommunityTypeModal: () => setIsCommunityTypeModalOpen(false),
  };
};

