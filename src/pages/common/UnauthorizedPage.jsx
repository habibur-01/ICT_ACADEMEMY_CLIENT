import { Link, useLocation } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
export function getDashboardPathForRole(role) {
  if (role === 'admin') return '/admin';
  if (role === 'teacher') return '/teacher';
  return '/student';
}

export function UnauthorizedPage() {
  const { user } = useAuth();
  const location = useLocation();
  const requiredRoles = (location.state)?.requiredRoles;

  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400">
        <ShieldAlert className="h-7 w-7" />
      </div>
      <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
        Access Restricted
      </h1>
      <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        Your current account role is{' '}
        <strong className="capitalize text-slate-900 dark:text-white">
          {user?.role ?? 'guest'}
        </strong>
        {requiredRoles && requiredRoles.length > 0 && (
          <>
            , and this route requires{' '}
            <strong className="capitalize text-slate-900 dark:text-white">
              {requiredRoles.join(' or ')}
            </strong>{' '}
            permissions.
          </>
        )}
      </p>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link
          to={user ? getDashboardPathForRole(user?.role) : '/login'}
          className="inline-flex items-center gap-2 rounded-lg bg-[#EE3B2B] hover:bg-[#D62F20] px-5 py-2.5 text-sm font-semibold text-white transition-colors"
        >
          Go to My Dashboard
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Home
        </Link>
      </div>
    </div>
  );
}
