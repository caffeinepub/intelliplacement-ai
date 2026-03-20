import { Toaster } from "@/components/ui/sonner";
import { useQuery } from "@tanstack/react-query";
import {
  Link,
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { Brain, ShieldCheck } from "lucide-react";
import { useActor } from "./hooks/useActor";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import AdminDashboard from "./pages/AdminDashboard";
import BrowseStudents from "./pages/BrowseStudents";
import CompanyDashboard from "./pages/CompanyDashboard";
import CompanyProfileForm from "./pages/CompanyProfileForm";
import LandingPage from "./pages/LandingPage";
import StudentDashboard from "./pages/StudentDashboard";
import StudentProfileForm from "./pages/StudentProfileForm";

function useIsAdmin() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

function RootLayout() {
  const { identity, login, clear, isLoggingIn } = useInternetIdentity();
  const isLoggedIn = !!identity;
  const { data: isAdmin } = useIsAdmin();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2" data-ocid="nav.link">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Brain className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-display text-xl font-bold text-foreground">
              IntelliPlacement
            </span>
            <span className="hidden text-xs font-medium text-muted-foreground sm:block">
              AI
            </span>
          </Link>

          <nav className="flex items-center gap-3">
            {isLoggedIn && (
              <>
                <Link
                  to="/student/dashboard"
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                  data-ocid="nav.student_dashboard.link"
                >
                  Student
                </Link>
                <Link
                  to="/company/dashboard"
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                  data-ocid="nav.company_dashboard.link"
                >
                  Company
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
                    data-ocid="nav.admin.link"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Admin
                  </Link>
                )}
              </>
            )}
            {isLoggedIn ? (
              <button
                type="button"
                onClick={clear}
                className="rounded-lg border border-border px-4 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
                data-ocid="nav.logout.button"
              >
                Sign Out
              </button>
            ) : (
              <button
                type="button"
                onClick={login}
                disabled={isLoggingIn}
                className="rounded-lg bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-50"
                data-ocid="nav.login.button"
              >
                {isLoggingIn ? "Connecting…" : "Sign In"}
              </button>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <Toaster richColors position="top-right" />
    </div>
  );
}

const rootRoute = createRootRoute({ component: RootLayout });

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: LandingPage,
});

const studentDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/student/dashboard",
  component: StudentDashboard,
});

const studentProfileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/student/profile",
  component: StudentProfileForm,
});

const companyDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/company/dashboard",
  component: CompanyDashboard,
});

const companyProfileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/company/profile",
  component: CompanyProfileForm,
});

const browseStudentsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/company/browse",
  component: BrowseStudents,
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: AdminDashboard,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  studentDashboardRoute,
  studentProfileRoute,
  companyDashboardRoute,
  companyProfileRoute,
  browseStudentsRoute,
  adminRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
