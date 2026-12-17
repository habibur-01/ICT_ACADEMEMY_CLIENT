import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { NotFoundPage } from "../pages/common/NotFoundPage";

export function ProtectedRoute({ role, children }) {
  const { user, isLoading } = useAuth();

  // Authentication check 
  if (isLoading) {
    return <div>Loading...</div>;
  }

  // Login check
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Role match 
  if (role && user.role !== role) {
    return <NotFoundPage />;
  }

  return children;
}


