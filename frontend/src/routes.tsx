import { lazy, Suspense, type ReactElement, type ReactNode } from "react";
import { Navigate, createBrowserRouter } from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import { useAuth } from "./context/AuthContext";

// Lazy load page components
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Landing = lazy(() => import("./pages/Landing"));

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

// Define application routes
const routes = [
  { path: "/", element: withSuspense(<Landing />) },
  { path: "/login", element: withSuspense(<Login />) },
  { path: "/register", element: withSuspense(<Register />) },
  {
    path: "/",
    element: <ProtectedShell />,
    children: [
      { path: "dashboard", element: withSuspense(<Dashboard />) },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
];

// Create the application router
export const router = createBrowserRouter(routes);
