import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import {
  BookOpen,
  Building2,
  Loader2,
  Search,
  Star,
  StarOff,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { StudentProfile } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAllStudents,
  useShortlistStudent,
  useShortlistedStudents,
} from "../hooks/useQueries";

const BRANCHES = [
  "All",
  "Computer Science",
  "Information Technology",
  "Electronics & Communication",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Chemical Engineering",
  "Data Science",
  "Artificial Intelligence",
];

function ScorePill({ score }: { score: number }) {
  const s = Math.round(score);
  if (s >= 75)
    return (
      <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-700">
        {s}
      </span>
    );
  if (s >= 50)
    return (
      <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
        {s}
      </span>
    );
  return (
    <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
      {s}
    </span>
  );
}

function StudentCard({
  student,
  isShortlisted,
  index,
}: { student: StudentProfile; isShortlisted: boolean; index: number }) {
  const shortlist = useShortlistStudent();

  async function toggle() {
    try {
      await shortlist.mutateAsync({
        studentId: student.id.toString(),
        action: isShortlisted ? "remove" : "add",
      });
      toast.success(
        isShortlisted ? "Removed from shortlist" : "Added to shortlist",
      );
    } catch {
      toast.error("Action failed. Please try again.");
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 * (index % 10) }}
    >
      <Card
        className="hover:shadow-md transition-shadow"
        data-ocid={`browse.item.${index}`}
      >
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold truncate">{student.fullName}</h3>
                <ScorePill score={student.placementScore} />
              </div>
              <p className="text-sm text-muted-foreground mt-0.5">
                {student.branch}
              </p>
            </div>
            <Button
              variant={isShortlisted ? "default" : "outline"}
              size="sm"
              onClick={toggle}
              disabled={shortlist.isPending}
              data-ocid={`browse.${isShortlisted ? "delete_button" : "primary_button"}.${index}`}
            >
              {shortlist.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : isShortlisted ? (
                <>
                  <StarOff className="h-3.5 w-3.5 mr-1" />
                  Remove
                </>
              ) : (
                <>
                  <Star className="h-3.5 w-3.5 mr-1" />
                  Shortlist
                </>
              )}
            </Button>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
            <div className="rounded-md bg-muted/50 p-2 text-center">
              <div className="font-semibold text-foreground">
                {student.cgpa.toFixed(1)}
              </div>
              <div className="text-muted-foreground">CGPA</div>
            </div>
            <div className="rounded-md bg-muted/50 p-2 text-center">
              <div className="font-semibold text-foreground">
                {student.aptitudeTestScore}
              </div>
              <div className="text-muted-foreground">Aptitude</div>
            </div>
            <div className="rounded-md bg-muted/50 p-2 text-center">
              <div className="font-semibold text-foreground">
                {student.internships.toString()}
              </div>
              <div className="text-muted-foreground">Internships</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function BrowseStudents() {
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const { data: students, isLoading } = useAllStudents();
  const { data: shortlisted } = useShortlistedStudents();
  const shortlistedIds = new Set(
    (shortlisted ?? []).map((s) => s.id.toString()),
  );

  const [search, setSearch] = useState("");
  const [branch, setBranch] = useState("All");
  const [minScore, setMinScore] = useState(0);
  const [minCGPA, setMinCGPA] = useState(0);

  if (!identity) {
    return (
      <div
        className="flex flex-col items-center justify-center min-h-[60vh] gap-6 px-4"
        data-ocid="browse.login.section"
      >
        <div className="text-center max-w-md">
          <Users className="h-16 w-16 text-primary mx-auto mb-4" />
          <h2 className="font-display text-3xl font-bold mb-2">
            Browse Students
          </h2>
          <p className="text-muted-foreground mb-6">
            Sign in as a company to search and shortlist candidates.
          </p>
          <Button
            size="lg"
            onClick={login}
            disabled={isLoggingIn}
            data-ocid="browse.login.button"
          >
            {isLoggingIn ? "Connecting…" : "Sign In to Continue"}
          </Button>
        </div>
      </div>
    );
  }

  const filtered = (students ?? []).filter((s) => {
    const matchSearch =
      !search ||
      s.fullName.toLowerCase().includes(search.toLowerCase()) ||
      s.branch.toLowerCase().includes(search.toLowerCase());
    const matchBranch = branch === "All" || s.branch === branch;
    const matchScore = s.placementScore >= minScore;
    const matchCGPA = s.cgpa >= minCGPA;
    return matchSearch && matchBranch && matchScore && matchCGPA;
  });

  const sorted = [...filtered].sort(
    (a, b) => b.placementScore - a.placementScore,
  );

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="font-display text-3xl font-bold">Browse Candidates</h1>
        <p className="text-muted-foreground mt-1">
          Search, filter, and shortlist top-ranked students
        </p>
      </motion.div>

      {/* Filters */}
      <Card className="mb-6 p-5">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <Label>Search</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Name or branch…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                data-ocid="browse.search_input"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Branch</Label>
            <Select value={branch} onValueChange={setBranch}>
              <SelectTrigger data-ocid="browse.branch.select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {BRANCHES.map((b) => (
                  <SelectItem key={b} value={b}>
                    {b}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <Label>Min Score</Label>
              <span className="text-xs text-primary font-semibold">
                {minScore}+
              </span>
            </div>
            <Slider
              min={0}
              max={100}
              step={5}
              value={[minScore]}
              onValueChange={([v]) => setMinScore(v)}
            />
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <Label>Min CGPA</Label>
              <span className="text-xs text-primary font-semibold">
                {minCGPA.toFixed(1)}+
              </span>
            </div>
            <Slider
              min={0}
              max={10}
              step={0.5}
              value={[minCGPA]}
              onValueChange={([v]) => setMinCGPA(v)}
            />
          </div>
        </div>
      </Card>

      {/* Results */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-muted-foreground">
          {isLoading
            ? "Loading…"
            : `${sorted.length} candidate${sorted.length !== 1 ? "s" : ""} found`}
        </p>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <BookOpen className="h-4 w-4" />
          Sorted by placement score
        </div>
      </div>

      {isLoading ? (
        <div
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
          data-ocid="browse.loading_state"
        >
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-48 rounded-xl" />
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <div
          className="text-center py-20 border-2 border-dashed border-border rounded-2xl"
          data-ocid="browse.empty_state"
        >
          <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-40" />
          <p className="font-medium text-muted-foreground">
            No candidates match your filters
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Try adjusting the filters above
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sorted.map((s, i) => (
            <StudentCard
              key={s.id.toString()}
              student={s}
              isShortlisted={shortlistedIds.has(s.id.toString())}
              index={i + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}
