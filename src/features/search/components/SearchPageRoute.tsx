import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ROUTES } from '../../../core/routes/routes.ts';
import { SearchPage } from './SearchPage.tsx';
import { SearchResultItem } from '../types/search.types.ts';

/**
 * Route-level container for /search — wires route navigation into the
 * prop-driven SearchPage (which DiscoverPage also embeds inline with
 * different onCancel/onSelectItem behavior, so the navigation glue can't
 * move into SearchPage itself without breaking that reuse).
 */
export const SearchPageRoute: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleBack = () => {
    if (location.key !== 'default') {
      navigate(-1);
    } else {
      navigate(ROUTES.HOME, { replace: true });
    }
  };

  const handleSelectItem = (item: SearchResultItem) => {
    if (item.type === 'user') {
      navigate(ROUTES.PROFILE_USER(item.id));
    } else if (item.type === 'community') {
      navigate(ROUTES.COMMUNITY(item.id));
    }
  };

  return <SearchPage onBack={handleBack} onSelectItem={handleSelectItem} />;
};
