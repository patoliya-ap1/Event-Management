import { Navigate } from "react-router-dom";
import { useAppSelector } from "../hooks";
import type { ReactNode } from "react";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: string[];
  guestOnly?: boolean;
  redirectTo?: string;
}

const ProtectedRoute = ({
  children,
  allowedRoles,
  guestOnly = false,
  redirectTo = "/login",
}: ProtectedRouteProps) => {
  const { isLoggedIn, user, loading, initialized } = useAppSelector(
    (state) => state.auth,
  );

  if (loading || !initialized) return null;

  // 🔹 Guest-only pages (login, register)
  if (guestOnly) {
    if (isLoggedIn) {
      // Admin → dashboard
      if (user?.role === "ADMIN") return <Navigate to="/dashboard" />;
      // User → home
      return <Navigate to="/" />;
    }
    return children;
  }

  // 🔹 Not logged in
  if (!isLoggedIn) {
    return <Navigate to={redirectTo} />;
  }

  // 🔹 Role restriction
  if (allowedRoles && !allowedRoles.includes(user?.role ?? "")) {
    // Admin trying user page → dashboard
    if (user?.role === "ADMIN") return <Navigate to="/dashboard" />;
    // User trying admin page → home
    return <Navigate to="/" />;
  }

  return children;
};

export default ProtectedRoute;
