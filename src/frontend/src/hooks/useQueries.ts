import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CompanyProfile, StudentProfile, UserProfile } from "../backend.d";
import { useActor } from "./useActor";

export function useUserRole() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["userRole"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUserProfile() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["userProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllStudents() {
  const { actor, isFetching } = useActor();
  return useQuery<StudentProfile[]>({
    queryKey: ["allStudents"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllStudentsForCompanies();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllCompanies() {
  const { actor, isFetching } = useActor();
  return useQuery<CompanyProfile[]>({
    queryKey: ["allCompanies"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllCompanies();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useTopStudents(limit = 10) {
  const { actor, isFetching } = useActor();
  return useQuery<StudentProfile[]>({
    queryKey: ["topStudents", limit],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getTopRankedStudents(BigInt(limit));
    },
    enabled: !!actor && !isFetching,
  });
}

export function useShortlistedStudents() {
  const { actor, isFetching } = useActor();
  return useQuery<StudentProfile[]>({
    queryKey: ["shortlistedStudents"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getShortlistedStudentsForCompany();
    },
    enabled: !!actor && !isFetching,
  });
}

export function usePlacementPrediction(studentId: string | null) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["prediction", studentId],
    queryFn: async () => {
      if (!actor || !studentId) return null;
      const { Principal } = await import("@icp-sdk/core/principal");
      return actor.getPlacementPredictionResult(Principal.fromText(studentId));
    },
    enabled: !!actor && !isFetching && !!studentId,
  });
}

export function useSaveUserProfile() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Not connected");
      await actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["userProfile"] }),
  });
}

export function useSaveStudentProfile() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (profile: StudentProfile) => {
      if (!actor) throw new Error("Not connected");
      await actor.addUpdateStudentProfile(profile);
    },
    onSuccess: () => {
      // Invalidate all queries so dashboard refreshes with new saved data
      qc.invalidateQueries({ queryKey: ["userProfile"] });
      // Use exact: false to invalidate ALL prediction queries regardless of studentId
      qc.invalidateQueries({ queryKey: ["prediction"], exact: false });
      qc.invalidateQueries({ queryKey: ["topStudents"] });
      qc.invalidateQueries({ queryKey: ["allStudents"] });
    },
  });
}

export function useSaveCompanyProfile() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (profile: CompanyProfile) => {
      if (!actor) throw new Error("Not connected");
      await actor.addUpdateCompanyProfile(profile);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["allCompanies"] }),
  });
}

export function useShortlistStudent() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      studentId,
      action,
    }: { studentId: string; action: "add" | "remove" }) => {
      if (!actor) throw new Error("Not connected");
      const { Principal } = await import("@icp-sdk/core/principal");
      const p = Principal.fromText(studentId);
      if (action === "add") await actor.shortlistStudent(p);
      else await actor.unshortlistStudent(p);
    },
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["shortlistedStudents"] }),
  });
}

export function useSeedData() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      await actor.seedDemoData();
    },
    onSuccess: () => {
      qc.invalidateQueries();
    },
  });
}
