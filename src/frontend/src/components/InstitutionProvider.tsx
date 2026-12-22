import type { InstitutionProfile } from "@/backend";
import {
  useGetActiveInstitutionProfile,
  useIsCallerPro,
  useListInstitutionProfiles,
  useSetActiveInstitutionProfile,
} from "@/hooks/useQueries";
import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useMemo,
} from "react";

interface InstitutionContextValue {
  /** Every institution profile the caller owns. */
  profiles: InstitutionProfile[];
  /** The profile every page is currently scoped to. */
  active: InstitutionProfile | null;
  /** True while the active profile is still resolving. */
  isLoading: boolean;
  /** True once the active profile query has settled. */
  isFetched: boolean;
  /** True when the caller has no institution profile yet (first login). */
  needsSetup: boolean;
  /** Pro entitlement — unlocks additional institution profiles. */
  isPro: boolean;
  /** Switch the whole workspace to another institution profile. */
  switchProfile: (id: bigint) => void;
  isSwitching: boolean;
}

const InstitutionContext = createContext<InstitutionContextValue | null>(null);

export function InstitutionProvider({ children }: { children: ReactNode }) {
  const profilesQuery = useListInstitutionProfiles();
  const activeQuery = useGetActiveInstitutionProfile();
  const proQuery = useIsCallerPro();
  const setActive = useSetActiveInstitutionProfile();

  const profiles = useMemo(
    () => [...(profilesQuery.data ?? [])].sort((a, b) => Number(a.id - b.id)),
    [profilesQuery.data],
  );

  const active = activeQuery.data ?? null;
  const isLoading = activeQuery.isLoading || profilesQuery.isLoading;
  const isFetched = activeQuery.isFetched && profilesQuery.isFetched;
  const needsSetup = isFetched && !isLoading && active === null;

  const switchProfile = useCallback(
    (id: bigint) => {
      if (active?.id === id) return;
      setActive.mutate(id);
    },
    [active?.id, setActive],
  );

  const value = useMemo<InstitutionContextValue>(
    () => ({
      profiles,
      active,
      isLoading,
      isFetched,
      needsSetup,
      isPro: proQuery.data ?? false,
      switchProfile,
      isSwitching: setActive.isPending,
    }),
    [
      profiles,
      active,
      isLoading,
      isFetched,
      needsSetup,
      proQuery.data,
      switchProfile,
      setActive.isPending,
    ],
  );

  return (
    <InstitutionContext.Provider value={value}>
      {children}
    </InstitutionContext.Provider>
  );
}

export function useInstitution(): InstitutionContextValue {
  const context = useContext(InstitutionContext);
  if (!context) {
    throw new Error(
      "useInstitution must be used within an InstitutionProvider",
    );
  }
  return context;
}
