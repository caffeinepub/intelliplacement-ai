import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  GraduationCap,
  Loader2,
  Lock,
  Shield,
  ShieldCheck,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { CompanyProfile, StudentProfile } from "../backend.d";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

function useClaimAdmin() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      return actor.claimAdminIfNone();
    },
    onSuccess: (claimed) => {
      if (claimed) {
        toast.success("You are now the admin! You have full access.");
        qc.invalidateQueries({ queryKey: ["isAdmin"] });
      } else {
        toast.error("An admin already exists. Only one admin is allowed.");
      }
    },
    onError: () => toast.error("Failed to claim admin. Please try again."),
  });
}

function useAdminStudents(isAdmin: boolean) {
  const { actor, isFetching } = useActor();
  return useQuery<StudentProfile[]>({
    queryKey: ["adminStudents"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllStudentsForCompanies();
    },
    enabled: !!actor && !isFetching && isAdmin,
  });
}

function useAdminCompanies(isAdmin: boolean) {
  const { actor, isFetching } = useActor();
  return useQuery<CompanyProfile[]>({
    queryKey: ["adminCompanies"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllCompanies();
    },
    enabled: !!actor && !isFetching && isAdmin,
  });
}

function useSeedDemo() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      await actor.seedDemoData();
    },
    onSuccess: () => {
      toast.success("Demo data loaded successfully!");
      qc.invalidateQueries();
    },
    onError: () => toast.error("Failed to load demo data."),
  });
}

export default function AdminDashboard() {
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const { data: isAdmin, isLoading: adminLoading } = useIsAdmin();
  const claimAdmin = useClaimAdmin();
  const seedDemo = useSeedDemo();
  const { data: students, isLoading: studentsLoading } = useAdminStudents(
    !!isAdmin,
  );
  const { data: companies, isLoading: companiesLoading } = useAdminCompanies(
    !!isAdmin,
  );
  const [activeTab, setActiveTab] = useState<"students" | "companies">(
    "students",
  );

  if (!identity) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 px-4">
        <div className="text-center max-w-md">
          <Shield className="h-16 w-16 text-primary mx-auto mb-4" />
          <h2 className="font-display text-3xl font-bold mb-2">Admin Panel</h2>
          <p className="text-muted-foreground mb-6">
            Sign in with your Internet Identity to access the admin panel.
          </p>
          <Button size="lg" onClick={login} disabled={isLoggingIn}>
            {isLoggingIn ? "Connecting..." : "Sign In"}
          </Button>
        </div>
      </div>
    );
  }

  if (adminLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Not admin -- show claim or access denied
  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 px-4">
        <div className="text-center max-w-md">
          <Lock className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="font-display text-3xl font-bold mb-2">Admin Access</h2>
          <p className="text-muted-foreground mb-6">
            Only the project owner can access this panel. If you are the owner
            and no admin has been set up yet, claim admin access below.
          </p>
          <Button
            size="lg"
            onClick={() => claimAdmin.mutate()}
            disabled={claimAdmin.isPending}
          >
            {claimAdmin.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Claiming...
              </>
            ) : (
              <>
                <ShieldCheck className="mr-2 h-5 w-5" /> Claim Admin Access
              </>
            )}
          </Button>
          <p className="text-xs text-muted-foreground mt-3">
            This can only be done once. After you claim admin, no other user can
            become admin.
          </p>
        </div>
      </div>
    );
  }

  // Admin dashboard
  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-8 flex-wrap gap-4"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
            <ShieldCheck className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold">Admin Panel</h1>
            <p className="text-muted-foreground text-sm">
              You have full access to manage this project
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          onClick={() => seedDemo.mutate()}
          disabled={seedDemo.isPending}
        >
          {seedDemo.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading...
            </>
          ) : (
            "Load Demo Data"
          )}
        </Button>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100">
              <GraduationCap className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <div className="font-display text-3xl font-bold">
                {students?.length ?? 0}
              </div>
              <div className="text-sm text-muted-foreground">
                Total Students
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100">
              <Building2 className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <div className="font-display text-3xl font-bold">
                {companies?.length ?? 0}
              </div>
              <div className="text-sm text-muted-foreground">
                Total Companies
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button
          type="button"
          onClick={() => setActiveTab("students")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === "students"
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:text-foreground"
          }`}
        >
          <GraduationCap className="inline h-4 w-4 mr-1.5" />
          Students
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("companies")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            activeTab === "companies"
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:text-foreground"
          }`}
        >
          <Building2 className="inline h-4 w-4 mr-1.5" />
          Companies
        </button>
      </div>

      {/* Students Table */}
      {activeTab === "students" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-4 w-4" /> All Students
            </CardTitle>
          </CardHeader>
          <CardContent>
            {studentsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 rounded-lg" />
                ))}
              </div>
            ) : !students || students.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No students registered yet. Load demo data to get started.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-2 text-muted-foreground font-medium">
                        Name
                      </th>
                      <th className="text-left py-3 px-2 text-muted-foreground font-medium">
                        Branch
                      </th>
                      <th className="text-left py-3 px-2 text-muted-foreground font-medium">
                        CGPA
                      </th>
                      <th className="text-left py-3 px-2 text-muted-foreground font-medium">
                        Score
                      </th>
                      <th className="text-left py-3 px-2 text-muted-foreground font-medium">
                        Year
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((s) => (
                      <tr
                        key={s.id.toString()}
                        className="border-b border-border/50 hover:bg-muted/30 transition-colors"
                      >
                        <td className="py-3 px-2 font-medium">{s.fullName}</td>
                        <td className="py-3 px-2 text-muted-foreground">
                          {s.branch}
                        </td>
                        <td className="py-3 px-2">{s.cgpa.toFixed(1)}</td>
                        <td className="py-3 px-2">
                          <Badge
                            className={
                              s.placementScore >= 75
                                ? "bg-green-100 text-green-700 border-green-200"
                                : s.placementScore >= 50
                                  ? "bg-amber-100 text-amber-700 border-amber-200"
                                  : "bg-red-100 text-red-700 border-red-200"
                            }
                          >
                            {Math.round(s.placementScore)}
                          </Badge>
                        </td>
                        <td className="py-3 px-2 text-muted-foreground">
                          {s.graduationYear.toString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Companies Table */}
      {activeTab === "companies" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Building2 className="h-4 w-4" /> All Companies
            </CardTitle>
          </CardHeader>
          <CardContent>
            {companiesLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 rounded-lg" />
                ))}
              </div>
            ) : !companies || companies.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No companies registered yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-2 text-muted-foreground font-medium">
                        Company
                      </th>
                      <th className="text-left py-3 px-2 text-muted-foreground font-medium">
                        Industry
                      </th>
                      <th className="text-left py-3 px-2 text-muted-foreground font-medium">
                        Min CGPA
                      </th>
                      <th className="text-left py-3 px-2 text-muted-foreground font-medium">
                        Min Aptitude
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {companies.map((c) => (
                      <tr
                        key={c.id.toString()}
                        className="border-b border-border/50 hover:bg-muted/30 transition-colors"
                      >
                        <td className="py-3 px-2 font-medium">
                          {c.companyName}
                        </td>
                        <td className="py-3 px-2 text-muted-foreground">
                          {c.industry}
                        </td>
                        <td className="py-3 px-2">
                          {c.minCGPARequirement.toFixed(1)}
                        </td>
                        <td className="py-3 px-2">
                          {c.minAptitudeRequirement.toFixed(1)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
