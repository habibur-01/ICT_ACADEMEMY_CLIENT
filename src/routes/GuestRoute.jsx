import { Navigate } from "react-router-dom";
import { getDashboardPathForRole, useAuth } from "../context/AuthContext";

export function GuestRoute({ children }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (user) {
    return (
      <Navigate to={getDashboardPathForRole(user.role)} replace />
    );
  }

  return children;
}