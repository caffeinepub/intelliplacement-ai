import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { useNavigate } from "@tanstack/react-router";
import {
  CheckCircle2,
  GraduationCap,
  Loader2,
  Save,
  Upload,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  usePlacementPrediction,
  useSaveStudentProfile,
} from "../hooks/useQueries";
import { type ParsedResume, parseResumeText } from "../utils/resumeParser";

const BRANCHES = [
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

const CURRENT_YEAR = new Date().getFullYear();

interface FormState {
  fullName: string;
  email: string;
  branch: string;
  graduationYear: number;
  cgpa: number;
  aptitudeTestScore: number;
  technicalTestScore: number;
  communicationSkills: number;
  programmingSkills: number;
  softSkills: number;
  internships: number;
}

const DEFAULTS: FormState = {
  fullName: "",
  email: "",
  branch: "Computer Science",
  graduationYear: CURRENT_YEAR,
  cgpa: 7.0,
  aptitudeTestScore: 60,
  technicalTestScore: 60,
  communicationSkills: 5,
  programmingSkills: 5,
  softSkills: 5,
  internships: 0,
};

function ResumeSummary({ parsed }: { parsed: ParsedResume }) {
  const items: { label: string; value: string }[] = [];
  if (parsed.fullName) items.push({ label: "Name", value: parsed.fullName });
  if (parsed.email) items.push({ label: "Email", value: parsed.email });
  if (parsed.cgpa) items.push({ label: "CGPA", value: parsed.cgpa.toFixed(1) });
  if (parsed.branch) items.push({ label: "Branch", value: parsed.branch });
  if (parsed.graduationYear)
    items.push({ label: "Grad Year", value: String(parsed.graduationYear) });
  if (parsed.internships)
    items.push({ label: "Internships", value: String(parsed.internships) });

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-4 rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-900 dark:bg-green-950/40"
      data-ocid="profile.resume_summary.section"
    >
      <div className="flex items-center gap-2 mb-3">
        <CheckCircle2 className="h-4 w-4 text-green-600" />
        <span className="text-sm font-semibold text-green-700 dark:text-green-400">
          Resume parsed successfully
        </span>
      </div>
      {items.length > 0 && (
        <div className="grid grid-cols-2 gap-2 mb-3">
          {items.map((item) => (
            <div key={item.label} className="text-xs">
              <span className="text-muted-foreground">{item.label}: </span>
              <span className="font-medium">{item.value}</span>
            </div>
          ))}
        </div>
      )}
      {parsed.detectedSkills.length > 0 && (
        <div>
          <p className="text-xs text-muted-foreground mb-1.5">
            Detected skills:
          </p>
          <div className="flex flex-wrap gap-1">
            {parsed.detectedSkills.slice(0, 12).map((skill) => (
              <Badge key={skill} variant="secondary" className="text-xs">
                {skill}
              </Badge>
            ))}
            {parsed.detectedSkills.length > 12 && (
              <Badge variant="secondary" className="text-xs">
                +{parsed.detectedSkills.length - 12} more
              </Badge>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
}

export default function StudentProfileForm() {
  const navigate = useNavigate();
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const studentId = identity?.getPrincipal().toString() ?? null;
  const { data: prediction, isLoading } = usePlacementPrediction(studentId);
  const saveProfile = useSaveStudentProfile();

  const [form, setForm] = useState<FormState>(DEFAULTS);
  const [parsedResume, setParsedResume] = useState<ParsedResume | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (prediction?.profile) {
      const p = prediction.profile;
      setForm({
        fullName: p.fullName,
        email: p.email,
        branch: p.branch,
        graduationYear: Number(p.graduationYear),
        cgpa: p.cgpa,
        aptitudeTestScore: p.aptitudeTestScore,
        technicalTestScore: p.technicalTestScore,
        communicationSkills: Number(p.communicationSkills),
        programmingSkills: Number(p.programmingSkills),
        softSkills: Number(p.softSkills),
        internships: Number(p.internships),
      });
    }
  }, [prediction]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!identity) {
      toast.error("Please sign in first.");
      return;
    }
    try {
      await saveProfile.mutateAsync({
        id: identity.getPrincipal() as any,
        fullName: form.fullName,
        email: form.email,
        branch: form.branch,
        graduationYear: BigInt(form.graduationYear),
        cgpa: form.cgpa,
        aptitudeTestScore: form.aptitudeTestScore,
        technicalTestScore: form.technicalTestScore,
        communicationSkills: BigInt(form.communicationSkills),
        programmingSkills: BigInt(form.programmingSkills),
        softSkills: BigInt(form.softSkills),
        internships: BigInt(form.internships),
        placementScore: 0,
      });
      toast.success("Profile saved! Your prediction score has been updated.");
      navigate({ to: "/student/dashboard" });
    } catch {
      toast.error("Failed to save profile. Please try again.");
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setResumeFile(file);
    setParsedResume(null);
  }

  function handleParseResume() {
    if (!resumeFile) return;
    setIsParsing(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const parsed = parseResumeText(text);
      setParsedResume(parsed);
      // Auto-fill form fields only where values were detected
      setForm((prev) => ({
        ...prev,
        ...(parsed.fullName ? { fullName: parsed.fullName } : {}),
        ...(parsed.email ? { email: parsed.email } : {}),
        ...(parsed.branch ? { branch: parsed.branch } : {}),
        ...(parsed.graduationYear
          ? { graduationYear: parsed.graduationYear }
          : {}),
        ...(parsed.cgpa ? { cgpa: parsed.cgpa } : {}),
        ...(parsed.communicationSkills
          ? { communicationSkills: parsed.communicationSkills }
          : {}),
        ...(parsed.programmingSkills
          ? { programmingSkills: parsed.programmingSkills }
          : {}),
        ...(parsed.softSkills ? { softSkills: parsed.softSkills } : {}),
        ...(parsed.internships !== undefined
          ? { internships: parsed.internships }
          : {}),
      }));
      setIsParsing(false);
      toast.success("Resume parsed! Fields auto-filled where detected.");
    };
    reader.onerror = () => {
      setIsParsing(false);
      toast.error("Could not read the file. Try a .txt resume.");
    };
    reader.readAsText(resumeFile);
  }

  if (!identity) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 px-4">
        <div className="text-center max-w-md">
          <GraduationCap className="h-16 w-16 text-primary mx-auto mb-4" />
          <h2 className="font-display text-3xl font-bold mb-2">
            Student Profile
          </h2>
          <p className="text-muted-foreground mb-6">
            Sign in to create or update your profile.
          </p>
          <Button
            size="lg"
            onClick={login}
            disabled={isLoggingIn}
            data-ocid="profile.login.button"
          >
            {isLoggingIn ? "Connecting…" : "Sign In to Continue"}
          </Button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div
        className="container mx-auto px-4 py-8 max-w-2xl"
        data-ocid="profile.loading_state"
      >
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-32 rounded-xl mb-4" />
        ))}
      </div>
    );
  }

  function field(key: keyof FormState, val: string | number) {
    setForm((prev) => ({ ...prev, [key]: val }));
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="font-display text-3xl font-bold">Student Profile</h1>
        <p className="text-muted-foreground mt-1">
          Fill in your details to get an accurate placement prediction.
        </p>
      </motion.div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6"
        data-ocid="profile.form"
      >
        {/* Resume Upload Card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="border-dashed border-2 border-primary/30 bg-primary/5">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Upload className="h-4 w-4 text-primary" />
                Resume Upload & Auto-Fill
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Upload your resume (PDF or TXT) to automatically extract your
                details and update your profile.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <Input
                    ref={fileInputRef}
                    type="file"
                    accept=".txt,.pdf"
                    onChange={handleFileChange}
                    className="cursor-pointer file:cursor-pointer file:mr-3 file:rounded file:border-0 file:bg-primary/10 file:px-3 file:py-1 file:text-xs file:font-medium file:text-primary"
                    data-ocid="profile.resume.upload_button"
                  />
                </div>
                <Button
                  type="button"
                  variant="default"
                  disabled={!resumeFile || isParsing}
                  onClick={handleParseResume}
                  data-ocid="profile.resume.submit_button"
                >
                  {isParsing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Parsing…
                    </>
                  ) : (
                    <>
                      <Upload className="mr-2 h-4 w-4" /> Parse & Auto-Fill
                    </>
                  )}
                </Button>
              </div>
              {parsedResume && <ResumeSummary parsed={parsedResume} />}
            </CardContent>
          </Card>
        </motion.div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  value={form.fullName}
                  onChange={(e) => field("fullName", e.target.value)}
                  placeholder="Priya Sharma"
                  required
                  data-ocid="profile.fullName.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => field("email", e.target.value)}
                  placeholder="priya@college.edu"
                  required
                  data-ocid="profile.email.input"
                />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Branch / Department</Label>
                <Select
                  value={form.branch}
                  onValueChange={(v) => field("branch", v)}
                >
                  <SelectTrigger data-ocid="profile.branch.select">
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
                <Label htmlFor="gradYear">Graduation Year</Label>
                <Input
                  id="gradYear"
                  type="number"
                  min={2020}
                  max={2035}
                  value={form.graduationYear}
                  onChange={(e) =>
                    field("graduationYear", Number.parseInt(e.target.value))
                  }
                  data-ocid="profile.graduationYear.input"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Academic Scores</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>CGPA (0 – 10)</Label>
                <span className="text-sm font-semibold text-primary">
                  {form.cgpa.toFixed(1)}
                </span>
              </div>
              <Slider
                min={0}
                max={10}
                step={0.1}
                value={[form.cgpa]}
                onValueChange={([v]) => field("cgpa", v)}
                data-ocid="profile.cgpa.input"
              />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>Aptitude Test Score (0 – 100)</Label>
                <span className="text-sm font-semibold text-primary">
                  {form.aptitudeTestScore}
                </span>
              </div>
              <Slider
                min={0}
                max={100}
                step={1}
                value={[form.aptitudeTestScore]}
                onValueChange={([v]) => field("aptitudeTestScore", v)}
                data-ocid="profile.aptitudeTestScore.input"
              />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>Technical Test Score (0 – 100)</Label>
                <span className="text-sm font-semibold text-primary">
                  {form.technicalTestScore}
                </span>
              </div>
              <Slider
                min={0}
                max={100}
                step={1}
                value={[form.technicalTestScore]}
                onValueChange={([v]) => field("technicalTestScore", v)}
                data-ocid="profile.technicalTestScore.input"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Skills & Experience</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {(
              [
                ["programmingSkills", "Programming Skills"],
                ["communicationSkills", "Communication Skills"],
                ["softSkills", "Soft Skills"],
              ] as [keyof FormState, string][]
            ).map(([key, label]) => (
              <div key={key} className="space-y-2">
                <div className="flex justify-between">
                  <Label>{label} (1 – 10)</Label>
                  <span className="text-sm font-semibold text-primary">
                    {form[key]}
                  </span>
                </div>
                <Slider
                  min={1}
                  max={10}
                  step={1}
                  value={[form[key] as number]}
                  onValueChange={([v]) => field(key, v)}
                  data-ocid={`profile.${key}.input`}
                />
              </div>
            ))}
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>Internships Completed</Label>
                <span className="text-sm font-semibold text-primary">
                  {form.internships}
                </span>
              </div>
              <Slider
                min={0}
                max={10}
                step={1}
                value={[form.internships]}
                onValueChange={([v]) => field("internships", v)}
                data-ocid="profile.internships.input"
              />
            </div>
          </CardContent>
        </Card>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={saveProfile.isPending}
          data-ocid="profile.submit.button"
        >
          {saveProfile.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving…
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" /> Save & Get Prediction
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
