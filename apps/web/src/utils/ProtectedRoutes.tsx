import { useAuth } from "@/hooks/use-auth";
import { Outlet, Navigate } from "react-router-dom";

/** Gate on auth only; trial state is a banner + per-write 402, not a route block (ADR-20). */
export function ProtectedRoutes() {
  const { token, isLoading } = useAuth();

  if (isLoading || token === "initializing") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/auth?mode=login" replace />;
  }

  return <Outlet />;
}
