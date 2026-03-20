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
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "@tanstack/react-router";
import { Building2, Loader2, Save } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useAllCompanies, useSaveCompanyProfile } from "../hooks/useQueries";

const INDUSTRIES = [
  "Information Technology",
  "Software Development",
  "Data Analytics",
  "Finance & Banking",
  "Consulting",
  "Healthcare",
  "E-Commerce",
  "Telecommunications",
  "Manufacturing",
  "Education",
];

interface FormState {
  companyName: string;
  industry: string;
  description: string;
  minCGPARequirement: number;
  minAptitudeRequirement: number;
}

const DEFAULTS: FormState = {
  companyName: "",
  industry: "Information Technology",
  description: "",
  minCGPARequirement: 6.5,
  minAptitudeRequirement: 50,
};

export default function CompanyProfileForm() {
  const navigate = useNavigate();
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const { data: companies } = useAllCompanies();
  const saveProfile = useSaveCompanyProfile();
  const [form, setForm] = useState<FormState>(DEFAULTS);

  useEffect(() => {
    if (identity && companies) {
      const myId = identity.getPrincipal().toString();
      const mine = companies.find((c) => c.id.toString() === myId);
      if (mine) {
        setForm({
          companyName: mine.companyName,
          industry: mine.industry,
          description: mine.description,
          minCGPARequirement: mine.minCGPARequirement,
          minAptitudeRequirement: mine.minAptitudeRequirement,
        });
      }
    }
  }, [identity, companies]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!identity) {
      toast.error("Please sign in first.");
      return;
    }
    try {
      await saveProfile.mutateAsync({
        id: identity.getPrincipal() as any,
        companyName: form.companyName,
        industry: form.industry,
        description: form.description,
        minCGPARequirement: form.minCGPARequirement,
        minAptitudeRequirement: form.minAptitudeRequirement,
      });
      toast.success("Company profile saved!");
      navigate({ to: "/company/dashboard" });
    } catch {
      toast.error("Failed to save profile.");
    }
  }

  if (!identity) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 px-4">
        <div className="text-center max-w-md">
          <Building2 className="h-16 w-16 text-primary mx-auto mb-4" />
          <h2 className="font-display text-3xl font-bold mb-2">
            Company Profile
          </h2>
          <p className="text-muted-foreground mb-6">
            Sign in to set up your company profile.
          </p>
          <Button
            size="lg"
            onClick={login}
            disabled={isLoggingIn}
            data-ocid="company_profile.login.button"
          >
            {isLoggingIn ? "Connecting…" : "Sign In to Continue"}
          </Button>
        </div>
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
        <h1 className="font-display text-3xl font-bold">Company Profile</h1>
        <p className="text-muted-foreground mt-1">
          Set your company details and minimum candidate requirements.
        </p>
      </motion.div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6"
        data-ocid="company_profile.form"
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Company Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="companyName">Company Name</Label>
              <Input
                id="companyName"
                value={form.companyName}
                onChange={(e) => field("companyName", e.target.value)}
                placeholder="Acme Technologies"
                required
                data-ocid="company_profile.companyName.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Industry</Label>
              <Select
                value={form.industry}
                onValueChange={(v) => field("industry", v)}
              >
                <SelectTrigger data-ocid="company_profile.industry.select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {INDUSTRIES.map((ind) => (
                    <SelectItem key={ind} value={ind}>
                      {ind}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="description">Company Description</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => field("description", e.target.value)}
                placeholder="Brief description of your company, culture, and what you're looking for…"
                rows={4}
                data-ocid="company_profile.description.textarea"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Minimum Requirements</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>Minimum CGPA</Label>
                <span className="text-sm font-semibold text-primary">
                  {form.minCGPARequirement.toFixed(1)}
                </span>
              </div>
              <Slider
                min={0}
                max={10}
                step={0.1}
                value={[form.minCGPARequirement]}
                onValueChange={([v]) => field("minCGPARequirement", v)}
                data-ocid="company_profile.minCGPA.input"
              />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>Minimum Aptitude Score</Label>
                <span className="text-sm font-semibold text-primary">
                  {form.minAptitudeRequirement}
                </span>
              </div>
              <Slider
                min={0}
                max={100}
                step={1}
                value={[form.minAptitudeRequirement]}
                onValueChange={([v]) => field("minAptitudeRequirement", v)}
                data-ocid="company_profile.minAptitude.input"
              />
            </div>
          </CardContent>
        </Card>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={saveProfile.isPending}
          data-ocid="company_profile.submit.button"
        >
          {saveProfile.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving…
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" /> Save Company Profile
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
