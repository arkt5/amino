import { useEffect, useMemo, useRef, useState } from 'react';
import { userProfileService, PublicUserProfile } from '../services/userProfileService.ts';

/**
 * Shared "collect ids → dedupe → batch fetch → map" pattern, extracted from
 * the identical logic that used to live separately in six hooks. Ids already
 * resolved are cached in a ref for the hook's lifetime (same Set-based model
 * as the original useChatRoom sender-profile effect) so a later call with an
 * overlapping id list never re-fetches — this can only reduce reads versus
 * the pre-extraction code, never increase them.
 *
 * `loading` is derived (not a separate state slice) precisely so it flips to
 * true in the same render that a new id appears, before the fetch effect has
 * even run — avoiding a one-frame "loaded but empty" flash that a state-based
 * flag set from inside the effect would introduce.
 *
 * Three ref-backed sets track each id's fetch status: `fetchedIdsRef`
 * (successfully resolved — permanent, backs the flicker-avoidance property
 * above), `inFlightRef` (currently being fetched right now, so a second
 * effect run before the first request settles never fires a duplicate read),
 * and `failedIdsRef` (attempted and failed — settled, so `loading` doesn't
 * get stuck forever, but not permanent: it's cleared the next time this same
 * id shows up as missing, so a later id-list change — a new render, an
 * explicit refetch upstream — gives it another chance instead of
 * blackholing that profile for the rest of the component's lifetime).
 */
export const useProfilesMap = (ids: (string | undefined | null)[]) => {
  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const [profiles, setProfiles] = useState<Record<string, PublicUserProfile>>({});
  const [error, setError] = useState<string | null>(null);
  const fetchedIdsRef = useRef<Set<string>>(new Set());
  const inFlightRef = useRef<Set<string>>(new Set());
  const failedIdsRef = useRef<Set<string>>(new Set());

  const uniqueIds = useMemo(
    () => Array.from(new Set(ids.filter((id): id is string => Boolean(id)))),
    [ids]
  );

  useEffect(() => {
    const missingIds = uniqueIds.filter(
      (id) => !fetchedIdsRef.current.has(id) && !inFlightRef.current.has(id)
    );
    if (missingIds.length === 0) return;

    missingIds.forEach((id) => {
      failedIdsRef.current.delete(id);
      inFlightRef.current.add(id);
    });

    userProfileService
      .getPublicUserProfiles(missingIds)
      .then((fetched) => {
        missingIds.forEach((id) => inFlightRef.current.delete(id));
        if (!isMountedRef.current) return;
        fetched.forEach((p) => fetchedIdsRef.current.add(p.uid));
        setProfiles((prev) => {
          const next = { ...prev };
          fetched.forEach((p) => {
            next[p.uid] = p;
          });
          return next;
        });
      })
      .catch((err) => {
        console.error('Failed to fetch profiles:', err);
        missingIds.forEach((id) => {
          inFlightRef.current.delete(id);
          failedIdsRef.current.add(id);
        });
        if (isMountedRef.current) {
          setError('error');
          // Always a fresh reference (even on a repeat failure with the same
          // message, where setError('error') alone would bail out on
          // identical-primitive equality) so `loading` below is guaranteed
          // to recompute and never gets stuck showing true forever.
          setProfiles((prev) => ({ ...prev }));
        }
      });
  }, [uniqueIds]);

  const loading = useMemo(
    () => uniqueIds.some((id) => !fetchedIdsRef.current.has(id) && !failedIdsRef.current.has(id)),
    [uniqueIds, profiles]
  );

  return { profiles, loading, error };
};
