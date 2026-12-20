// import { Navigate } from "react-router-dom";
// import { useAuth } from "../context/AuthContext";
// import { NotFoundPage } from "../pages/common/NotFoundPage";

// export function ProtectedRoute({ role, children }) {
//   const { user, isLoading } = useAuth();

//   // Authentication check 
//   if (isLoading) {
//     return <div>Loading...</div>;
//   }

//   // Login check
//   if (!user) {
//     return <Navigate to="/login" replace />;
//   }

//   // Role match 
//   if (role && user.role !== role) {
//     return <NotFoundPage />;
//   }

//   return children;
// }

import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';



export function ProtectedRoute({ allowedRoles, children }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#070B1A]">
        <div className="flex flex-col items-center gap-3 text-slate-600 dark:text-slate-300">
          <Loader2 className="h-6 w-6 animate-spin text-[#EE3B2B]" />
          <p className="text-sm font-medium">Checking account access…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    const from = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?from=${from}`} replace />;
  }

  if (!allowedRoles.includes(user?.role)) {
    return <Navigate to="/unauthorized" replace state={{ requiredRoles: allowedRoles }} />;
  }

  return <>{children}</>;
}

