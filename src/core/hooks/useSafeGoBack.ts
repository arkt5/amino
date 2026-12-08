import { useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

/**
 * Returns the current router history if this screen was reached by
 * navigating within the app, or `fallbackRoute` if reached directly
 * (e.g. a bookmarked link, `location.key === 'default'`) where there is
 * no history entry to go back to.
 */
export const useSafeGoBack = (fallbackRoute: string): (() => void) => {
  const navigate = useNavigate();
  const location = useLocation();

  return useCallback(() => {
    if (location.key !== 'default') {
      navigate(-1);
    } else {
      navigate(fallbackRoute, { replace: true });
    }
  }, [navigate, location.key, fallbackRoute]);
};
