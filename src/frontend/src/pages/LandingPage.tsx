import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "@tanstack/react-router";
import {
  Brain,
  Building2,
  CheckCircle2,
  GraduationCap,
  Sparkles,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const STATS = [
  { label: "Students Predicted", value: "12,400+" },
  { label: "Companies Onboarded", value: "380+" },
  { label: "Prediction Accuracy", value: "94.2%" },
  { label: "Placements Facilitated", value: "8,900+" },
];

const STUDENT_FEATURES = [
  "AI-powered placement probability score",
  "Profile analysis across 7 key metrics",
  "Personalized improvement recommendations",
  "Real-time ranking among peers",
  "Company match suggestions",
];

const COMPANY_FEATURES = [
  "Browse pre-screened, ranked candidates",
  "Filter by CGPA, skills, aptitude scores",
  "Shortlist and manage talent pipeline",
  "Minimum requirement filtering",
  "Instant access to top-ranked students",
];

export default function LandingPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-sidebar via-sidebar/90 to-primary/80 py-20 text-sidebar-foreground">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Badge className="mb-6 bg-primary/30 text-sidebar-foreground border-primary/40 hover:bg-primary/40">
                <Sparkles className="mr-1.5 h-3 w-3" />
                Advanced ML Placement Prediction
              </Badge>
              <h1 className="font-display text-5xl lg:text-6xl font-bold leading-tight mb-6">
                Predict Your{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-cyan-300">
                  Placement
                </span>{" "}
                with AI
              </h1>
              <p className="text-lg text-sidebar-foreground/80 mb-8 max-w-lg">
                IntelliPlacement AI analyzes your academic profile, skills, and
                aptitude to deliver precise placement predictions and connect
                you with top companies.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button
                  size="lg"
                  onClick={login}
                  disabled={isLoggingIn}
                  className="bg-white text-sidebar hover:bg-white/90 font-semibold shadow-glow"
                  data-ocid="hero.login.button"
                >
                  <GraduationCap className="mr-2 h-5 w-5" />
                  {isLoggingIn ? "Connecting…" : "Get My Prediction"}
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={login}
                  disabled={isLoggingIn}
                  className="border-white/30 text-sidebar-foreground hover:bg-white/10"
                  data-ocid="hero.company_login.button"
                >
                  <Building2 className="mr-2 h-5 w-5" />
                  I'm a Company
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="hidden lg:block"
            >
              <img
                src="/assets/generated/hero-intelliplacement.dim_1200x600.png"
                alt="IntelliPlacement AI Dashboard"
                className="rounded-2xl shadow-2xl ring-1 ring-white/10"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-border bg-card py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i }}
                className="text-center"
              >
                <div className="font-display text-3xl font-bold text-primary">
                  {stat.value}
                </div>
                <div className="mt-1 text-sm text-muted-foreground">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* For Students & Companies */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="font-display text-4xl font-bold mb-4">
              Built for Everyone in the Placement Journey
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Whether you're a student seeking opportunities or a company
              hunting for talent, IntelliPlacement AI streamlines the entire
              process.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Student card */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <Card className="h-full border-2 hover:border-primary/40 transition-colors">
                <CardContent className="p-8">
                  <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                    <GraduationCap className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="font-display text-2xl font-bold mb-3">
                    For Students
                  </h3>
                  <p className="text-muted-foreground mb-6">
                    Get a data-driven placement probability score based on your
                    academic and skill profile, with actionable insights to
                    improve.
                  </p>
                  <ul className="space-y-3 mb-8">
                    {STUDENT_FEATURES.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link
                    to="/student/dashboard"
                    data-ocid="landing.student.link"
                  >
                    <Button className="w-full" size="lg">
                      <TrendingUp className="mr-2 h-4 w-4" /> View Student
                      Dashboard
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>

            {/* Company card */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <Card className="h-full border-2 hover:border-primary/40 transition-colors">
                <CardContent className="p-8">
                  <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                    <Building2 className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="font-display text-2xl font-bold mb-3">
                    For Companies
                  </h3>
                  <p className="text-muted-foreground mb-6">
                    Access a curated pool of AI-ranked candidates filtered by
                    your requirements. Shortlist and hire faster.
                  </p>
                  <ul className="space-y-3 mb-8">
                    {COMPANY_FEATURES.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link
                    to="/company/dashboard"
                    data-ocid="landing.company.link"
                  >
                    <Button className="w-full" size="lg" variant="outline">
                      <Users className="mr-2 h-4 w-4" /> View Company Dashboard
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-muted/30 py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="font-display text-4xl font-bold mb-4">
              How the AI Works
            </h2>
            <p className="text-muted-foreground">
              Seven key parameters power our prediction engine
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {[
              {
                icon: Brain,
                title: "CGPA Analysis",
                desc: "Academic performance weighted by industry benchmarks",
              },
              {
                icon: Zap,
                title: "Aptitude & Tech Scores",
                desc: "Aptitude and technical test performance evaluated",
              },
              {
                icon: TrendingUp,
                title: "Skills Assessment",
                desc: "Programming, communication, and soft skills rated",
              },
              {
                icon: Users,
                title: "Experience Factor",
                desc: "Internship experience amplifies placement score",
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 * i }}
              >
                <Card className="text-center p-6 hover:shadow-md transition-shadow">
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                    <item.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h4 className="font-semibold mb-2">{item.title}</h4>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
