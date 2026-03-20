import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  BookOpen,
  BriefcaseBusiness,
  CheckCircle2,
  FileText,
  GraduationCap,
  Info,
  Lightbulb,
  Loader2,
  Pencil,
  Save,
  TrendingUp,
  Upload,
  User,
  XCircle,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  usePlacementPrediction,
  useSaveStudentProfile,
  useUserProfile,
} from "../hooks/useQueries";
import {
  type ParsedResume,
  type ResumeVerdict,
  calculateResumeScore,
  generateResumeVerdict,
  parseResumeText,
} from "../utils/resumeParser";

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

function MetricBar({
  label,
  value,
  max,
}: { label: string; value: number; max: number }) {
  const pct = Math.round((value / max) * 100);
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">
          {value} / {max}
        </span>
      </div>
      <Progress value={pct} className="h-2" />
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
        data-ocid="resume.verdict.panel"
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
          Profile Strength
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

      {/* Accepted / positive reasons */}
      {verdict.verdict === "accepted" && verdict.reasons.length > 0 && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            <span className="font-semibold text-green-800 text-sm">
              Why You&apos;d Likely Be Selected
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

      {/* Moderate — show both */}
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

      {/* Rejected */}
      {verdict.verdict === "rejected" &&
        verdict.rejectionReasons.length > 0 && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4">
            <div className="flex items-center gap-2 mb-3">
              <XCircle className="h-5 w-5 text-red-600" />
              <span className="font-semibold text-red-800 text-sm">
                Why You May Be Rejected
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

      {/* Improvements */}
      {verdict.improvements.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb className="h-5 w-5 text-amber-500" />
            <span className="font-semibold text-amber-800 text-sm">
              How to Improve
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

      {/* Missing skills — only shown when NOT detected in resume */}
      {verdict.missingSkills.length > 0 && (
        <div>
          <p className="text-sm font-medium mb-2 flex items-center gap-1.5">
            <AlertCircle className="h-4 w-4 text-red-400" />
            Key Skills Not Found in Resume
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
          <p className="text-xs text-muted-foreground mt-1.5">
            These important skills were not detected in your uploaded resume.
          </p>
        </div>
      )}
    </div>
  );
}

function PredictionCharts({
  prediction,
}: {
  prediction: {
    profile: {
      cgpa: number;
      aptitudeTestScore: number;
      technicalTestScore: number;
      programmingSkills: bigint | number;
      communicationSkills: bigint | number;
      softSkills: bigint | number;
      internships: bigint | number;
    };
  };
}) {
  const p = prediction.profile;
  const prog = Number(p.programmingSkills);
  const comm = Number(p.communicationSkills);
  const soft = Number(p.softSkills);
  const intern = Number(p.internships);

  const radarData = [
    { subject: "CGPA", value: p.cgpa * 10 },
    { subject: "Aptitude", value: p.aptitudeTestScore },
    { subject: "Technical", value: p.technicalTestScore },
    { subject: "Programming", value: prog * 10 },
    { subject: "Communication", value: comm * 10 },
    { subject: "Soft Skills", value: soft * 10 },
  ];

  const barData = [
    {
      name: "CGPA",
      score: Math.round(((p.cgpa * 2.0) / 10) * 100) / 1,
      fill: "#6366f1",
    },
    {
      name: "Aptitude",
      score: Math.round((p.aptitudeTestScore / 10) * 100) / 1,
      fill: "#8b5cf6",
    },
    {
      name: "Technical",
      score: Math.round(((p.technicalTestScore * 2.0) / 10) * 100) / 1,
      fill: "#a78bfa",
    },
    {
      name: "Programming",
      score: Math.round(((prog * 10) / 10) * 100) / 1,
      fill: "#06b6d4",
    },
    {
      name: "Communication",
      score: Math.round(((comm * 5) / 10) * 100) / 1,
      fill: "#10b981",
    },
    {
      name: "Soft Skills",
      score: Math.round(((soft * 5) / 10) * 100) / 1,
      fill: "#f59e0b",
    },
    {
      name: "Internships",
      score: Math.round(((intern * 5) / 10) * 100) / 1,
      fill: "#f97316",
    },
  ];

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3 }}
        data-ocid="student.skills_chart.section"
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Zap className="h-4 w-4 text-primary" /> Skills Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <RadarChart data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11 }} />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  tick={{ fontSize: 9 }}
                />
                <Radar
                  name="Skills"
                  dataKey="value"
                  stroke="#6366f1"
                  fill="#6366f1"
                  fillOpacity={0.35}
                />
                <Tooltip
                  formatter={(v: number) => [`${v.toFixed(0)}`, "Score"]}
                />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.4 }}
        data-ocid="student.score_breakdown.section"
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingUp className="h-4 w-4 text-primary" /> Score Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart
                data={barData}
                margin={{ top: 5, right: 10, left: -10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} domain={[0, 100]} />
                <Tooltip
                  formatter={(v: number) => [
                    `${v.toFixed(1)}%`,
                    "Contribution",
                  ]}
                />
                <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                  {barData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

function ResumePredictor() {
  const { identity } = useInternetIdentity();
  const saveProfile = useSaveStudentProfile();

  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [parsed, setParsed] = useState<ParsedResume | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [verdict, setVerdict] = useState<ResumeVerdict | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setResumeFile(file);
    setParsed(null);
    setScore(null);
    setVerdict(null);
    setProfileSaved(false);
  }

  function handleParse() {
    if (!resumeFile) return;
    setIsParsing(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const result = parseResumeText(text);
      const s = calculateResumeScore(result);
      const v = generateResumeVerdict(result, s);
      setParsed(result);
      setScore(s);
      setVerdict(v);
      setIsParsing(false);
      toast.success("Resume analyzed! Prediction ready.");
    };
    reader.onerror = () => {
      setIsParsing(false);
      toast.error("Could not read file. Try a .txt resume.");
    };
    reader.readAsText(resumeFile);
  }

  async function handleSaveProfile() {
    if (!parsed || !identity) {
      toast.error("Please sign in to save your profile.");
      return;
    }
    setIsSaving(true);
    try {
      await saveProfile.mutateAsync({
        id: identity.getPrincipal() as any,
        fullName: parsed.fullName ?? "",
        email: parsed.email ?? "",
        branch: parsed.branch ?? "Computer Science",
        graduationYear: BigInt(
          parsed.graduationYear ?? new Date().getFullYear(),
        ),
        cgpa: parsed.cgpa ?? 7.0,
        aptitudeTestScore: parsed.aptitudeTestScore ?? 60,
        technicalTestScore: parsed.technicalTestScore ?? 60,
        communicationSkills: BigInt(parsed.communicationSkills ?? 5),
        programmingSkills: BigInt(parsed.programmingSkills ?? 5),
        softSkills: BigInt(parsed.softSkills ?? 5),
        internships: BigInt(parsed.internships ?? 0),
        placementScore: score ?? 0,
      });
      setProfileSaved(true);
      toast.success(
        "Profile saved from resume! Your prediction score is updated.",
      );
    } catch {
      toast.error("Failed to save profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  const scoreColor =
    score !== null
      ? score >= 75
        ? "text-green-600"
        : score >= 50
          ? "text-amber-600"
          : "text-red-600"
      : "";
  const scoreLabel =
    score !== null
      ? score >= 75
        ? "High Placement Chance"
        : score >= 50
          ? "Moderate Chance"
          : "Needs Improvement"
      : "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
    >
      <Card
        className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-background"
        data-ocid="resume.predictor.card"
      >
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <FileText className="h-5 w-5 text-primary" />
            Resume-Based Prediction
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Upload your resume for an instant placement estimate. Skills are
            detected automatically and your profile is saved.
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
                id="resume-quick-upload"
                data-ocid="resume.upload_button"
              />
              <label
                htmlFor="resume-quick-upload"
                className="flex items-center gap-2 cursor-pointer rounded-lg border border-dashed border-border px-4 py-3 text-sm text-muted-foreground hover:border-primary hover:text-primary transition-colors"
              >
                <Upload className="h-4 w-4" />
                {resumeFile ? resumeFile.name : "Choose PDF or TXT resume"}
              </label>
            </div>
            <Button
              type="button"
              disabled={!resumeFile || isParsing}
              onClick={handleParse}
              data-ocid="resume.submit_button"
            >
              {isParsing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing…
                </>
              ) : (
                <>
                  <Zap className="mr-2 h-4 w-4" /> Predict
                </>
              )}
            </Button>
          </div>

          {parsed && score !== null && verdict !== null && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4"
              data-ocid="resume.result.section"
            >
              <div className="flex flex-col sm:flex-row items-center gap-6 py-4">
                <ScoreRing score={score} />
                <div className="text-center sm:text-left space-y-2">
                  <div
                    className={`font-display text-2xl font-bold ${scoreColor}`}
                  >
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
                    Score: {score} / 100
                  </Badge>
                  <p className="text-xs text-muted-foreground max-w-xs">
                    Based on skills and information detected in your resume.
                  </p>
                </div>
              </div>

              {/* Skills detected in the resume */}
              {parsed.detectedSkills.length > 0 ? (
                <div>
                  <p className="text-sm font-medium mb-2 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    Skills Found in Your Resume ({parsed.detectedSkills.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {parsed.detectedSkills.map((skill) => (
                      <Badge
                        key={skill}
                        variant="secondary"
                        className="text-xs bg-green-50 text-green-700 border-green-200"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
                  No technical skills detected in the resume. Make sure your
                  resume is a plain text (.txt) file or a text-based PDF for
                  best results.
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                {parsed.cgpa && (
                  <div className="rounded-lg bg-muted/50 px-3 py-2 text-sm">
                    <div className="text-muted-foreground text-xs">CGPA</div>
                    <div className="font-semibold">
                      {parsed.cgpa.toFixed(1)}
                    </div>
                  </div>
                )}
                {parsed.branch && (
                  <div className="rounded-lg bg-muted/50 px-3 py-2 text-sm">
                    <div className="text-muted-foreground text-xs">Branch</div>
                    <div className="font-semibold truncate">
                      {parsed.branch}
                    </div>
                  </div>
                )}
                {parsed.internships !== undefined && (
                  <div className="rounded-lg bg-muted/50 px-3 py-2 text-sm">
                    <div className="text-muted-foreground text-xs">
                      Internships
                    </div>
                    <div className="font-semibold">{parsed.internships}</div>
                  </div>
                )}
              </div>

              {/* Verdict Panel */}
              <VerdictPanel verdict={verdict} />

              {/* Save Profile Button */}
              {identity && (
                <div className="rounded-lg border border-primary/30 bg-primary/5 p-4">
                  {profileSaved ? (
                    <div className="flex items-center gap-2 text-green-700 text-sm">
                      <CheckCircle2 className="h-4 w-4" />
                      Profile saved successfully! Your prediction score is
                      updated.
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                      <div className="flex-1">
                        <p className="text-sm font-medium">
                          Save resume data to your profile
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          This will update your student profile with the
                          detected information and prediction score.
                        </p>
                      </div>
                      <Button
                        size="sm"
                        onClick={handleSaveProfile}
                        disabled={isSaving}
                        data-ocid="resume.save_profile.button"
                      >
                        {isSaving ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />{" "}
                            Saving…
                          </>
                        ) : (
                          <>
                            <Save className="mr-2 h-4 w-4" /> Save to Profile
                          </>
                        )}
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {!identity && (
                <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 flex items-start gap-2">
                  <TrendingUp className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <p className="text-xs text-muted-foreground">
                    Want to save this prediction?{" "}
                    <Link
                      to="/student/profile"
                      className="text-primary font-medium underline underline-offset-2"
                    >
                      Sign in and complete your full profile
                    </Link>{" "}
                    for a detailed score.
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function StudentDashboard() {
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const studentId = identity?.getPrincipal().toString() ?? null;
  const { data: userProfile, isLoading: profileLoading } = useUserProfile();
  const { data: prediction, isLoading: predLoading } =
    usePlacementPrediction(studentId);

  if (!identity) {
    return (
      <div
        className="flex flex-col items-center justify-center min-h-[60vh] gap-6 px-4"
        data-ocid="student.login.section"
      >
        <div className="text-center max-w-md">
          <GraduationCap className="h-16 w-16 text-primary mx-auto mb-4" />
          <h2 className="font-display text-3xl font-bold mb-2">
            Student Dashboard
          </h2>
          <p className="text-muted-foreground mb-6">
            Sign in to view your placement prediction and profile.
          </p>
          <Button
            size="lg"
            onClick={login}
            disabled={isLoggingIn}
            data-ocid="student.login.button"
          >
            {isLoggingIn ? "Connecting…" : "Sign In to Continue"}
          </Button>
        </div>
      </div>
    );
  }

  const isLoading = profileLoading || predLoading;

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-8 flex-wrap gap-4"
      >
        <div>
          <h1 className="font-display text-3xl font-bold">Student Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            {userProfile?.name
              ? `Welcome back, ${userProfile.name}`
              : "Your AI-powered placement insights"}
          </p>
        </div>
        <Link to="/student/profile" data-ocid="student.edit_profile.button">
          <Button variant="outline">
            <Pencil className="mr-2 h-4 w-4" /> Edit Profile
          </Button>
        </Link>
      </motion.div>

      {isLoading ? (
        <div
          className="grid md:grid-cols-3 gap-6"
          data-ocid="student.loading_state"
        >
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48 rounded-xl" />
          ))}
        </div>
      ) : !prediction ? (
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16 border-2 border-dashed border-border rounded-2xl"
            data-ocid="student.empty_state"
          >
            <User className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="font-semibold text-xl mb-2">No profile yet</h3>
            <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
              Upload your resume below for an instant prediction, or create your
              full profile for detailed insights.
            </p>
            <Link
              to="/student/profile"
              data-ocid="student.create_profile.button"
            >
              <Button size="lg">
                <Pencil className="mr-2 h-4 w-4" /> Create Profile
              </Button>
            </Link>
          </motion.div>
          <ResumePredictor />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid md:grid-cols-3 gap-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <Card className="flex flex-col items-center justify-center py-8 border-2">
                <CardHeader className="pb-2">
                  <CardTitle className="text-center text-sm text-muted-foreground font-medium tracking-wide uppercase">
                    Placement Score
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center gap-3">
                  <ScoreRing
                    score={Math.round(prediction.profile.placementScore)}
                  />
                  <Badge
                    className={
                      prediction.profile.placementScore >= 75
                        ? "bg-green-100 text-green-700 border-green-200"
                        : prediction.profile.placementScore >= 50
                          ? "bg-amber-100 text-amber-700 border-amber-200"
                          : "bg-red-100 text-red-700 border-red-200"
                    }
                  >
                    {prediction.profile.placementScore >= 75
                      ? "High Chance"
                      : prediction.profile.placementScore >= 50
                        ? "Moderate"
                        : "Needs Work"}
                  </Badge>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="h-full">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <BookOpen className="h-4 w-4 text-primary" /> Academic
                    Profile
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <MetricBar
                    label="CGPA"
                    value={prediction.profile.cgpa}
                    max={10}
                  />
                  <MetricBar
                    label="Aptitude Score"
                    value={prediction.profile.aptitudeTestScore}
                    max={100}
                  />
                  <MetricBar
                    label="Technical Score"
                    value={prediction.profile.technicalTestScore}
                    max={100}
                  />
                  <div className="text-sm text-muted-foreground pt-1">
                    <span className="font-medium text-foreground">
                      {prediction.profile.branch}
                    </span>
                    {" — "}
                    Class of {prediction.profile.graduationYear.toString()}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="h-full">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Zap className="h-4 w-4 text-primary" /> Skills Profile
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <MetricBar
                    label="Programming Skills"
                    value={Number(prediction.profile.programmingSkills)}
                    max={10}
                  />
                  <MetricBar
                    label="Communication"
                    value={Number(prediction.profile.communicationSkills)}
                    max={10}
                  />
                  <MetricBar
                    label="Soft Skills"
                    value={Number(prediction.profile.softSkills)}
                    max={10}
                  />
                  <div className="text-sm text-muted-foreground pt-1">
                    Internships:{" "}
                    <span className="font-medium text-foreground">
                      {prediction.profile.internships.toString()}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <CheckCircle2 className="h-4 w-4 text-green-500" /> Your
                    Strengths
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {prediction.strengths.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Complete your profile to see strengths.
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {prediction.strengths.map((s) => (
                        <li key={s} className="flex items-start gap-2 text-sm">
                          <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                          {s}
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Lightbulb className="h-4 w-4 text-amber-500" /> Improvement
                    Tips
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {prediction.improvementTips.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Keep up the great work!
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {prediction.improvementTips.map((tip) => (
                        <li
                          key={tip}
                          className="flex items-start gap-2 text-sm"
                        >
                          <AlertCircle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                          {tip}
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <PredictionCharts prediction={prediction} />

          <div className="flex justify-center">
            <Link
              to="/student/profile"
              data-ocid="student.update_profile.button"
            >
              <Button variant="outline">
                <TrendingUp className="mr-2 h-4 w-4" /> Update Profile to
                Improve Score
              </Button>
            </Link>
          </div>

          <ResumePredictor />
        </div>
      )}
    </div>
  );
}
