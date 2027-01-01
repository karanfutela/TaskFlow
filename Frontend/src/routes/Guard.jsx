import { Navigate, Outlet } from "react-router";
import { useAuth } from "../features/auth/useAuth";

export default function Guard({ guestOnly = false }) {
  const { user, isPending, isError } = useAuth();

  if (isPending) return <p className="p-8">Loading...</p>;
  if (isError) return <p className="p-8">Can't reach the server. Refresh to try again.</p>;
  if (guestOnly && user) return <Navigate to="/projects" replace />;
  if (!guestOnly && !user) return <Navigate to="/login" replace />;
  return <Outlet />;
}