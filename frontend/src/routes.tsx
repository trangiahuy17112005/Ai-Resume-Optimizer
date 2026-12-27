import { lazy, Suspense, type ReactElement, type ReactNode } from "react";
import { Navigate, createBrowserRouter } from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import { useAuth } from "./context/AuthContext";

// Lazy load page components
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const AuthCallback = lazy(() => import("./pages/AuthCallback"));
const Landing = lazy(() => import("./pages/Landing"));
const History = lazy(() => import("./pages/History"));
const Insights = lazy(() => import("./pages/Insights"));
const ExportPage = lazy(() => import("./pages/Export"));
const Resumes = lazy(() => import("./pages/Resumes"));
const Versions = lazy(() => import("./pages/Versions"));
const Settings = lazy(() => import("./pages/Settings"));
const ResumeDetailPage = lazy(() => import("./pages/ResumeDetail"));
const AtsMatch = lazy(() => import("./pages/AtsMatch"));
const CoverLetters = lazy(() => import("./pages/CoverLetters"));
const Interview = lazy(() => import("./pages/Interview"));
const Admin = lazy(() => import("./pages/Admin"));

// Loading fallback displayed while a page is being loaded
function PageLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] text-[var(--ink-muted)] text-sm">
      Loading...
    </div>
  );
}

// Wrap page components with Suspense
function withSuspense(element: ReactNode): ReactElement {
  return <Suspense fallback={<PageLoading />}>{element}</Suspense>;
}

// Protect routes that require authentication
function ProtectedShell() {
  const { user, loading } = useAuth();

  if (loading) {
    return <PageLoading />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <AppShell />;
}

// Only admins can open the admin dashboard; everyone else goes back to their dashboard.
function AdminRoute(): ReactElement {
  const { user } = useAuth();

  if (!user || user.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return withSuspense(<Admin />);
}

// Define application routes
const routes = [
  { path: "/", element: withSuspense(<Landing />) },
  { path: "/login", element: withSuspense(<Login />) },
  { path: "/register", element: withSuspense(<Register />) },
  { path: "/forgot-password", element: withSuspense(<ForgotPassword />) },
  { path: "/reset-password", element: withSuspense(<ResetPassword />) },
  { path: "/auth/callback", element: withSuspense(<AuthCallback />) },
  {
    path: "/",
    element: <ProtectedShell />,
    children: [
      { path: "dashboard", element: withSuspense(<Dashboard />) },
      { path: "resumes", element: withSuspense(<Resumes />) },
      { path: "resumes/:id", element: withSuspense(<ResumeDetailPage />) },
      { path: "versions", element: withSuspense(<Versions />) },
      { path: "history", element: withSuspense(<History />) },
      { path: "insights", element: withSuspense(<Insights />) },
      { path: "settings", element: withSuspense(<Settings />) },
      { path: "resumes/:id/export", element: withSuspense(<ExportPage />) },
      { path: "ats-match", element: withSuspense(<AtsMatch />) },
      { path: "cover-letters", element: withSuspense(<CoverLetters />) },
      { path: "interview", element: withSuspense(<Interview />) },
      { path: "admin", element: <AdminRoute /> },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
];

// Create the application router
export const router = createBrowserRouter(routes);
