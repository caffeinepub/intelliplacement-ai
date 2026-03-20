import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  FileText,
  GraduationCap,
  Info,
  Lightbulb,
  Loader2,
  Pencil,
  Search,
  Star,
  TrendingUp,
  Upload,
  User,
  UserX,
  XCircle,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import type { StudentProfile } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useShortlistStudent,
  useShortlistedStudents,
} from "../hooks/useQueries";
import {
  type ParsedResume,
  type ResumeVerdict,
  calculateResumeScore,
  generateResumeVerdict,
  parseResumeText,
} from "../utils/resumeParser";

function ScoreBadge({ score }: { score: number }) {
  if (score >= 75)
    return (
      <Badge className="bg-green-100 text-green-700 border-green-200">
        {score.toFixed(0)}
      </Badge>
    );
  if (score >= 50)
    return (
      <Badge className="bg-amber-100 text-amber-700 border-amber-200">
        {score.toFixed(0)}
      </Badge>
    );
  return (
    <Badge className="bg-red-100 text-red-700 border-red-200">
      {score.toFixed(0)}
    </Badge>
  );
}

function ScoreRing({ score }: { score: number }) {
  const radius = 52;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (score / 100) * circ;
  const color = score >= 75 ? "#22c55e" : score >= 50 ? "#f59e0b" : "#ef4444";

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg
        width="140"
        height="140"
        className="-rotate-90"
        role="img"
        aria-label={`Placement score: ${score} out of 100`}
      >
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          className="text-muted"
        />
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1s ease" }}
        />
      </svg>
      <div className="absolute text-center">
        <div className="font-display text-3xl font-bold" style={{ color }}>
          {score}
        </div>
        <div className="text-xs text-muted-foreground">/ 100</div>
      </div>
    </div>
  );
}

function VerdictPanel({ verdict }: { verdict: ResumeVerdict }) {
  const isReady = verdict.workReadyLabel === "Ready for Work";
  const isPartial = verdict.workReadyLabel === "Partially Ready";

  const bannerConfig = isReady
    ? {
        bg: "bg-green-50",
        border: "border-green-300",
        iconBg: "bg-green-100",
        iconColor: "text-green-600",
        titleColor: "text-green-800",
        summaryColor: "text-green-700",
        icon: <CheckCircle2 className="h-7 w-7" />,
      }
    : isPartial
      ? {
          bg: "bg-amber-50",
          border: "border-amber-300",
          iconBg: "bg-amber-100",
          iconColor: "text-amber-600",
          titleColor: "text-amber-800",
          summaryColor: "text-amber-700",
          icon: <Info className="h-7 w-7" />,
        }
      : {
          bg: "bg-red-50",
          border: "border-red-300",
          iconBg: "bg-red-100",
          iconColor: "text-red-600",
          titleColor: "text-red-800",
          summaryColor: "text-red-700",
          icon: <XCircle className="h-7 w-7" />,
        };

  const { academics, technicalSkills, softSkills, experience } =
    verdict.categoryScores;

  const categoryItems = [
    {
      label: "Academics",
      value: academics,
      icon: <GraduationCap className="h-3.5 w-3.5" />,
    },
    {
      label: "Technical Skills",
      value: technicalSkills,
      icon: <Zap className="h-3.5 w-3.5" />,
    },
    {
      label: "Soft Skills",
      value: softSkills,
      icon: <User className="h-3.5 w-3.5" />,
    },
    {
      label: "Experience",
      value: experience,
      icon: <BriefcaseBusiness className="h-3.5 w-3.5" />,
    },
  ];

  return (
    <div className="space-y-4">
      {/* ── Work Readiness Verdict Banner ── */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className={`rounded-2xl border-2 ${bannerConfig.border} ${bannerConfig.bg} p-5`}
        data-ocid="company.resume_scanner.verdict.panel"
      >
        <div className="flex items-center gap-4">
          <div
            className={`rounded-full ${bannerConfig.iconBg} ${bannerConfig.iconColor} p-3 shrink-0`}
          >
            {bannerConfig.icon}
          </div>
          <div>
            <div
              className={`text-xl font-bold tracking-tight ${bannerConfig.titleColor}`}
            >
              {verdict.workReadyLabel}
            </div>
            <p className={`text-sm mt-0.5 ${bannerConfig.summaryColor}`}>
              {verdict.workReadySummary}
            </p>
          </div>
        </div>
      </motion.div>

      {/* ── Profile Strength ── */}
      <div className="rounded-xl border border-border bg-muted/30 p-4">
        <p className="text-sm font-semibold mb-3 flex items-center gap-1.5">
          <TrendingUp className="h-4 w-4 text-primary" />
          Candidate Profile Strength
        </p>
        <div className="space-y-3">
          {categoryItems.map((cat) => (
            <div key={cat.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  {cat.icon}
                  {cat.label}
                </span>
                <span
                  className={`font-semibold tabular-nums ${
                    cat.value >= 70
                      ? "text-green-600"
                      : cat.value >= 45
                        ? "text-amber-600"
                        : "text-red-500"
                  }`}
                >
                  {cat.value}%
                </span>
              </div>
              <Progress value={cat.value} className="h-2" />
            </div>
          ))}
        </div>
      </div>

      {verdict.verdict === "accepted" && verdict.reasons.length > 0 && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            <span className="font-semibold text-green-800 text-sm">
              Why This Candidate Would Likely Be Selected
            </span>
          </div>
          <ul className="space-y-1.5">
            {verdict.reasons.map((r) => (
              <li
                key={r}
                className="flex items-start gap-2 text-sm text-green-700"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-green-500" />
                {r}
              </li>
            ))}
          </ul>
        </div>
      )}

      {verdict.verdict === "moderate" && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Info className="h-5 w-5 text-amber-600" />
            <span className="font-semibold text-amber-800 text-sm">
              Mixed Assessment
            </span>
          </div>
          {verdict.reasons.length > 0 && (
            <div className="mb-3">
              <p className="text-xs font-medium text-green-700 mb-1.5 uppercase tracking-wide">
                Strengths
              </p>
              <ul className="space-y-1.5">
                {verdict.reasons.map((r) => (
                  <li
                    key={r}
                    className="flex items-start gap-2 text-sm text-green-700"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-green-500" />
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {verdict.rejectionReasons.length > 0 && (
            <div>
              <p className="text-xs font-medium text-amber-700 mb-1.5 uppercase tracking-wide">
                Concerns
              </p>
              <ul className="space-y-1.5">
                {verdict.rejectionReasons.map((r) => (
                  <li
                    key={r}
                    className="flex items-start gap-2 text-sm text-amber-700"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-500" />
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {verdict.verdict === "rejected" &&
        verdict.rejectionReasons.length > 0 && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4">
            <div className="flex items-center gap-2 mb-3">
              <XCircle className="h-5 w-5 text-red-600" />
              <span className="font-semibold text-red-800 text-sm">
                Why This Candidate May Be Rejected
              </span>
            </div>
            <ul className="space-y-1.5">
              {verdict.rejectionReasons.map((r) => (
                <li
                  key={r}
                  className="flex items-start gap-2 text-sm text-red-700"
                >
                  <XCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-500" />
                  {r}
                </li>
              ))}
            </ul>
          </div>
        )}

      {verdict.improvements.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb className="h-5 w-5 text-amber-500" />
            <span className="font-semibold text-amber-800 text-sm">
              Areas for Improvement
            </span>
          </div>
          <ul className="space-y-1.5">
            {verdict.improvements.map((tip) => (
              <li
                key={tip}
                className="flex items-start gap-2 text-sm text-amber-700"
              >
                <Lightbulb className="h-4 w-4 shrink-0 mt-0.5 text-amber-400" />
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      {verdict.missingSkills.length > 0 && (
        <div>
          <p className="text-sm font-medium mb-2 flex items-center gap-1.5">
            <AlertCircle className="h-4 w-4 text-red-400" />
            Key Skills Missing from Resume
          </p>
          <div className="flex flex-wrap gap-1.5">
            {verdict.missingSkills.map((skill) => (
              <Badge
                key={skill}
                variant="outline"
                className="text-xs border-red-200 text-red-600 bg-red-50"
              >
                {skill}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StudentRow({
  student,
  index,
}: { student: StudentProfile; index: number }) {
  const shortlist = useShortlistStudent();

  async function handleRemove() {
    try {
      await shortlist.mutateAsync({
        studentId: student.id.toString(),
        action: "remove",
      });
      toast.success("Removed from shortlist");
    } catch {
      toast.error("Failed to remove student");
    }
  }

  return (
    <TableRow data-ocid={`shortlist.item.${index}`}>
      <TableCell className="font-medium">{student.fullName}</TableCell>
      <TableCell className="text-muted-foreground">{student.branch}</TableCell>
      <TableCell>{student.cgpa.toFixed(2)}</TableCell>
      <TableCell>
        <ScoreBadge score={student.placementScore} />
      </TableCell>
      <TableCell>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleRemove}
          disabled={shortlist.isPending}
          data-ocid={`shortlist.delete_button.${index}`}
        >
          {shortlist.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <UserX className="h-4 w-4 text-destructive" />
          )}
        </Button>
      </TableCell>
    </TableRow>
  );
}

function CompanyResumeScanner() {
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [parsed, setParsed] = useState<ParsedResume | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [verdict, setVerdict] = useState<ResumeVerdict | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setResumeFile(file);
    setParsed(null);
    setScore(null);
    setVerdict(null);
  }

  function handleScan() {
    if (!resumeFile) return;
    setIsScanning(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const result = parseResumeText(text);
      const s = calculateResumeScore(result);
      const v = generateResumeVerdict(result, s);
      setParsed(result);
      setScore(s);
      setVerdict(v);
      setIsScanning(false);
      toast.success("Resume scanned! Assessment ready.");
    };
    reader.onerror = () => {
      setIsScanning(false);
      toast.error("Could not read file. Try a .txt resume.");
    };
    reader.readAsText(resumeFile);
  }

  const scoreLabel =
    score !== null
      ? score >= 75
        ? "Strong Candidate"
        : score >= 50
          ? "Moderate Fit"
          : "Weak Fit"
      : "";

  const scoreLabelColor =
    score !== null
      ? score >= 75
        ? "text-green-600"
        : score >= 50
          ? "text-amber-600"
          : "text-red-600"
      : "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
    >
      <Card
        className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-background"
        data-ocid="company.resume_scanner.card"
      >
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <FileText className="h-5 w-5 text-primary" />
            Candidate Resume Scanner
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Upload a candidate&apos;s resume to instantly assess their placement
            fit
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <input
                ref={fileRef}
                type="file"
                accept=".txt,.pdf"
                onChange={handleFileChange}
                className="hidden"
                id="company-resume-upload"
                data-ocid="company.resume_scanner.upload_button"
              />
              <label
                htmlFor="company-resume-upload"
                className="flex items-center gap-2 cursor-pointer rounded-lg border border-dashed border-border px-4 py-3 text-sm text-muted-foreground hover:border-primary hover:text-primary transition-colors"
              >
                <Upload className="h-4 w-4" />
                {resumeFile
                  ? resumeFile.name
                  : "Choose candidate PDF or TXT resume"}
              </label>
            </div>
            <Button
              type="button"
              disabled={!resumeFile || isScanning}
              onClick={handleScan}
              data-ocid="company.resume_scanner.submit_button"
            >
              {isScanning ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Scanning…
                </>
              ) : (
                <>
                  <Zap className="mr-2 h-4 w-4" /> Scan Resume
                </>
              )}
            </Button>
          </div>

          {parsed && score !== null && verdict !== null && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4"
              data-ocid="company.resume_scanner.result.section"
            >
              <div className="flex flex-col sm:flex-row items-center gap-6 py-4">
                <ScoreRing score={score} />
                <div className="text-center sm:text-left space-y-2">
                  {parsed.fullName && (
                    <div className="font-display text-xl font-bold">
                      {parsed.fullName}
                    </div>
                  )}
                  <div className={`font-semibold text-lg ${scoreLabelColor}`}>
                    {scoreLabel}
                  </div>
                  <Badge
                    className={
                      score >= 75
                        ? "bg-green-100 text-green-700 border-green-200"
                        : score >= 50
                          ? "bg-amber-100 text-amber-700 border-amber-200"
                          : "bg-red-100 text-red-700 border-red-200"
                    }
                  >
                    Fit Score: {score} / 100
                  </Badge>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    {parsed.cgpa && (
                      <div className="rounded-lg bg-muted/50 px-3 py-1.5 text-sm">
                        <div className="text-muted-foreground text-xs">
                          CGPA
                        </div>
                        <div className="font-semibold">
                          {parsed.cgpa.toFixed(1)}
                        </div>
                      </div>
                    )}
                    {parsed.internships !== undefined && (
                      <div className="rounded-lg bg-muted/50 px-3 py-1.5 text-sm">
                        <div className="text-muted-foreground text-xs">
                          Internships
                        </div>
                        <div className="font-semibold">
                          {parsed.internships}
                        </div>
                      </div>
                    )}
                    {parsed.branch && (
                      <div className="rounded-lg bg-muted/50 px-3 py-1.5 text-sm col-span-2">
                        <div className="text-muted-foreground text-xs">
                          Branch
                        </div>
                        <div className="font-semibold truncate">
                          {parsed.branch}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {parsed.detectedSkills.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-2">Detected Skills:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {parsed.detectedSkills.map((skill) => (
                      <Badge
                        key={skill}
                        variant="secondary"
                        className="text-xs"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <VerdictPanel verdict={verdict} />
            </motion.div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function CompanyDashboard() {
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const { data: shortlisted, isLoading } = useShortlistedStudents();

  if (!identity) {
    return (
      <div
        className="flex flex-col items-center justify-center min-h-[60vh] gap-6 px-4"
        data-ocid="company.login.section"
      >
        <div className="text-center max-w-md">
          <Building2 className="h-16 w-16 text-primary mx-auto mb-4" />
          <h2 className="font-display text-3xl font-bold mb-2">
            Company Dashboard
          </h2>
          <p className="text-muted-foreground mb-6">
            Sign in to manage your talent pipeline and browse candidates.
          </p>
          <Button
            size="lg"
            onClick={login}
            disabled={isLoggingIn}
            data-ocid="company.login.button"
          >
            {isLoggingIn ? "Connecting…" : "Sign In to Continue"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-8 flex-wrap gap-4"
      >
        <div>
          <h1 className="font-display text-3xl font-bold">Company Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Manage your shortlist and discover top talent
          </p>
        </div>
        <div className="flex gap-3">
          <Link to="/company/profile" data-ocid="company.edit_profile.button">
            <Button variant="outline">
              <Pencil className="mr-2 h-4 w-4" /> Edit Profile
            </Button>
          </Link>
          <Link to="/company/browse" data-ocid="company.browse.button">
            <Button>
              <Search className="mr-2 h-4 w-4" /> Browse Students
            </Button>
          </Link>
        </div>
      </motion.div>

      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        {[
          { label: "Shortlisted", value: shortlisted?.length ?? 0 },
          {
            label: "High Scorers (75+)",
            value:
              shortlisted?.filter((s) => s.placementScore >= 75).length ?? 0,
          },
          {
            label: "Avg Score",
            value: shortlisted?.length
              ? (
                  shortlisted.reduce((a, s) => a + s.placementScore, 0) /
                  shortlisted.length
                ).toFixed(1)
              : "—",
          },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * i }}
          >
            <Card>
              <CardContent className="pt-6">
                <div className="font-display text-3xl font-bold text-primary">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground mt-1">
                  {stat.label}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="h-4 w-4 text-primary" /> Shortlisted Candidates
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div data-ocid="shortlist.loading_state">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 mb-2 rounded" />
              ))}
            </div>
          ) : !shortlisted || shortlisted.length === 0 ? (
            <div
              className="text-center py-12 text-muted-foreground"
              data-ocid="shortlist.empty_state"
            >
              <Star className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No candidates shortlisted yet</p>
              <p className="text-sm mt-1">
                Browse students to add candidates to your pipeline.
              </p>
              <Link
                to="/company/browse"
                className="mt-4 inline-block"
                data-ocid="shortlist.browse.button"
              >
                <Button size="sm" className="mt-4">
                  <Search className="mr-2 h-4 w-4" /> Browse Students
                </Button>
              </Link>
            </div>
          ) : (
            <Table data-ocid="shortlist.table">
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Branch</TableHead>
                  <TableHead>CGPA</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {shortlisted.map((s, i) => (
                  <StudentRow key={s.id.toString()} student={s} index={i + 1} />
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <CompanyResumeScanner />
    </div>
  );
}
