import {
  type AcademicActivity,
  type AcademicActivityInput,
  type CaseInput,
  type CaseRecord,
  type CustomColumn,
  type CustomColumnInput,
  type InstitutionId,
  type InstitutionProfile,
  type InstitutionProfileInput,
  type ProcedureGroup,
  type ProcedureGroupInput,
  type ResidentProfile,
  type TrainingAttachment,
  type TrainingAttachmentInput,
  createActor,
} from "@/backend";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const queryKeys = {
  profile: ["profile"] as const,
  institutionProfiles: ["institutionProfiles"] as const,
  activeInstitution: ["activeInstitution"] as const,
  isPro: ["isPro"] as const,
  stripeConfigured: ["stripeConfigured"] as const,
  cases: ["cases"] as const,
  customColumns: ["customColumns"] as const,
  procedureGroups: ["procedureGroups"] as const,
  trainingAttachments: ["trainingAttachments"] as const,
  academicActivities: ["academicActivities"] as const,
};

/** Query keys whose data is scoped to the active institution. */
const INSTITUTION_SCOPED_KEYS = [
  queryKeys.cases,
  queryKeys.customColumns,
  queryKeys.procedureGroups,
  queryKeys.trainingAttachments,
  queryKeys.academicActivities,
] as const;

function invalidateInstitutionScoped(
  queryClient: ReturnType<typeof useQueryClient>,
) {
  for (const key of INSTITUTION_SCOPED_KEYS) {
    void queryClient.invalidateQueries({ queryKey: key });
  }
}

/* ----------------------------- Profile ----------------------------- */

export function useGetCallerProfile() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<ResidentProfile | null>({
    queryKey: queryKeys.profile,
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerProfile();
    },
    enabled: !!actor && !isFetching,
    retry: false,
  });
}

export function useSaveCallerProfile() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: ResidentProfile) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.saveCallerProfile(profile);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.profile });
    },
  });
}

/* --------------------------- Institutions -------------------------- */

export function useListInstitutionProfiles() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<InstitutionProfile[]>({
    queryKey: queryKeys.institutionProfiles,
    queryFn: async () => {
      if (!actor) return [];
      return actor.listInstitutionProfiles();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetActiveInstitutionProfile() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<InstitutionProfile | null>({
    queryKey: queryKeys.activeInstitution,
    queryFn: async () => {
      if (!actor) return null;
      return actor.getActiveInstitutionProfile();
    },
    enabled: !!actor && !isFetching,
    retry: false,
  });
}

export function useIsCallerPro() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<boolean>({
    queryKey: queryKeys.isPro,
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerPro();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateInstitutionProfile() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: InstitutionProfileInput) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.createInstitutionProfile(input);
    },
    onSuccess: (result) => {
      if (result.__kind__ === "ok") {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.institutionProfiles,
        });
        void queryClient.invalidateQueries({
          queryKey: queryKeys.activeInstitution,
        });
        invalidateInstitutionScoped(queryClient);
      }
    },
  });
}

export function useUpdateInstitutionProfile() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      input,
    }: { id: InstitutionId; input: InstitutionProfileInput }) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.updateInstitutionProfile(id, input);
    },
    onSuccess: (result) => {
      if (result.__kind__ === "ok") {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.institutionProfiles,
        });
        void queryClient.invalidateQueries({
          queryKey: queryKeys.activeInstitution,
        });
      }
    },
  });
}

export function useSetActiveInstitutionProfile() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: InstitutionId) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.setActiveInstitutionProfile(id);
    },
    onSuccess: (result) => {
      if (result.__kind__ === "ok") {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.activeInstitution,
        });
        invalidateInstitutionScoped(queryClient);
      }
    },
  });
}

export function useMarkCallerPro() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.markCallerPro();
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.isPro });
    },
  });
}

/* ------------------------------ Stripe ----------------------------- */

export type CheckoutSession = {
  id: string;
  url: string;
};

/** Parse the raw Stripe checkout session JSON returned by the backend. */
function parseCheckoutSession(raw: string): CheckoutSession {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Stripe returned an unreadable checkout session.");
  }
  const session = parsed as Partial<CheckoutSession> | null;
  if (!session?.url || typeof session.url !== "string") {
    throw new Error("Stripe checkout session is missing its redirect URL.");
  }
  return { id: session.id ?? "", url: session.url };
}

export function useIsStripeConfigured() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<boolean>({
    queryKey: queryKeys.stripeConfigured,
    queryFn: async () => {
      if (!actor) return false;
      return actor.isStripeConfigured();
    },
    enabled: !!actor && !isFetching,
    retry: false,
  });
}

/**
 * Start a Pro checkout. Returns the parsed session so the caller can redirect
 * the browser to `session.url`; the session id is remembered by the backend so
 * `confirmProCheckout` can grant Pro to this caller.
 */
export function useCreateProCheckoutSession() {
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async (): Promise<CheckoutSession> => {
      if (!actor) throw new Error("Backend is not ready");
      const baseUrl = `${window.location.protocol}//${window.location.host}`;
      const successUrl = `${baseUrl}/payment-success`;
      const cancelUrl = `${baseUrl}/payment-failure`;
      const raw = await actor.createProCheckoutSession(successUrl, cancelUrl);
      return parseCheckoutSession(raw);
    },
  });
}

/**
 * Confirm a completed Pro checkout. On success the backend grants Pro to the
 * caller; refresh the Pro entitlement and the institution profile list so the
 * unlimited-profile path unlocks immediately.
 */
export function useConfirmProCheckout() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (sessionId: string) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.confirmProCheckout(sessionId);
    },
    onSuccess: (result) => {
      if (result.__kind__ === "ok" && result.ok) {
        void queryClient.invalidateQueries({ queryKey: queryKeys.isPro });
        void queryClient.invalidateQueries({
          queryKey: queryKeys.institutionProfiles,
        });
        void queryClient.invalidateQueries({
          queryKey: queryKeys.activeInstitution,
        });
      }
    },
  });
}

/* ------------------------------ Cases ------------------------------ */

export function useListCases() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<CaseRecord[]>({
    queryKey: queryKeys.cases,
    queryFn: async () => {
      if (!actor) return [];
      return actor.listCases();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddCase() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CaseInput) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.addCase(input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.cases });
    },
  });
}

export function useUpdateCase() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id: bigint; input: CaseInput }) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.updateCase(id, input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.cases });
    },
  });
}

export function useDeleteCase() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.deleteCase(id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.cases });
    },
  });
}

/* -------------------------- Custom columns ------------------------- */

export function useListCustomColumns() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<CustomColumn[]>({
    queryKey: queryKeys.customColumns,
    queryFn: async () => {
      if (!actor) return [];
      return actor.listCustomColumns();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddCustomColumn() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CustomColumnInput) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.addCustomColumn(input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.customColumns });
    },
  });
}

export function useUpdateCustomColumn() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      input,
    }: { id: bigint; input: CustomColumnInput }) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.updateCustomColumn(id, input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.customColumns });
    },
  });
}

export function useDeleteCustomColumn() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.deleteCustomColumn(id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.customColumns });
    },
  });
}

/* ------------------------- Procedure groups ------------------------ */

export function useListProcedureGroups() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<ProcedureGroup[]>({
    queryKey: queryKeys.procedureGroups,
    queryFn: async () => {
      if (!actor) return [];
      return actor.listProcedureGroups();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddProcedureGroup() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: ProcedureGroupInput) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.addProcedureGroup(input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.procedureGroups,
      });
    },
  });
}

export function useDeleteProcedureGroup() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.deleteProcedureGroup(id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.procedureGroups,
      });
    },
  });
}

/* ----------------------- Training attachments ---------------------- */

export function useListTrainingAttachments() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<TrainingAttachment[]>({
    queryKey: queryKeys.trainingAttachments,
    queryFn: async () => {
      if (!actor) return [];
      return actor.listTrainingAttachments();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddTrainingAttachment() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: TrainingAttachmentInput) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.addTrainingAttachment(input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.trainingAttachments,
      });
    },
  });
}

export function useUpdateTrainingAttachment() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      input,
    }: { id: bigint; input: TrainingAttachmentInput }) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.updateTrainingAttachment(id, input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.trainingAttachments,
      });
    },
  });
}

export function useDeleteTrainingAttachment() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.deleteTrainingAttachment(id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.trainingAttachments,
      });
    },
  });
}

/* ------------------------ Academic activities ---------------------- */

export function useListAcademicActivities() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<AcademicActivity[]>({
    queryKey: queryKeys.academicActivities,
    queryFn: async () => {
      if (!actor) return [];
      return actor.listAcademicActivities();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddAcademicActivity() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: AcademicActivityInput) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.addAcademicActivity(input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.academicActivities,
      });
    },
  });
}

export function useUpdateAcademicActivity() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      input,
    }: { id: bigint; input: AcademicActivityInput }) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.updateAcademicActivity(id, input);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.academicActivities,
      });
    },
  });
}

export function useDeleteAcademicActivity() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.deleteAcademicActivity(id);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: queryKeys.academicActivities,
      });
    },
  });
}
