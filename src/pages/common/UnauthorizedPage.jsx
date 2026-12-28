import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export function getDashboardPathForRole(role) {
  if (role === "admin") return "/admin";
  if (role === "teacher") return "/teacher";
  return "/student";
}

function AccessDeniedIllustration() {
  return (
    <svg
      viewBox="0 0 360 220"
      className="mx-auto h-52 w-auto"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Soft backdrop blob */}
      <path
        d="M58 175C34 150 28 104 54 74C78 46 122 24 176 26C232 28 286 52 312 88C336 122 326 168 292 184C254 202 90 206 58 175Z"
        fill="#EEF4FF"
      />
      {/* Leaf accents */}
      <path d="M126 175C114 142 122 108 148 92C146 124 142 152 126 175Z" fill="#DCE8FF" />
      <path d="M236 175C250 144 244 110 218 94C220 124 224 152 236 175Z" fill="#DCE8FF" />

      {/* Exclamation marks */}
      <rect x="134" y="42" width="6" height="22" rx="3" transform="rotate(-12 134 42)" fill="#7C9BFF" />
      <circle cx="139" cy="72" r="3.5" fill="#7C9BFF" />

      <rect x="176" y="18" width="8" height="28" rx="4" fill="#EE3B2B" />
      <circle cx="180" cy="54" r="4.5" fill="#EE3B2B" />

      <rect x="242" y="46" width="6" height="20" rx="3" transform="rotate(14 242 46)" fill="#7C9BFF" />
      <circle cx="240" cy="74" r="3.5" fill="#7C9BFF" />

      {/* Stop Octagon */}
      <polygon
        points="154,70 206,70 242,106 242,158 206,194 154,194 118,158 118,106"
        fill="#F15A29"
        stroke="#FFFFFF"
        strokeWidth="6"
      />
      <polygon
        points="157,78 203,78 234,109 234,155 203,186 157,186 126,155 126,109"
        fill="none"
        stroke="#FFD8CC"
        strokeWidth="2.5"
      />

      {/* Hand inside octagon */}
      <rect x="163" y="122" width="34" height="34" rx="10" fill="#FFE0C8" />
      <rect x="155" y="114" width="8" height="26" rx="4" fill="#FFE0C8" />
      <rect x="165" y="98" width="7.5" height="32" rx="3.75" fill="#FFE0C8" />
      <rect x="175" y="94" width="7.5" height="36" rx="3.75" fill="#FFE0C8" />
      <rect x="185" y="98" width="7.5" height="32" rx="3.75" fill="#FFE0C8" />
      <rect x="195" y="108" width="7" height="24" rx="3.5" fill="#FFE0C8" />

      {/* Left person */}
      <circle cx="92" cy="84" r="9" fill="#1E293B" />
      <path d="M78 100C78 94 84 92 92 92C100 92 106 95 106 102L108 130H78L78 100Z" fill="#7C9BFF" />
      <path d="M80 130H91L88 182H78L80 130Z" fill="#1E3A8A" />
      <path d="M92 130H104L102 182H92L92 130Z" fill="#1E3A8A" />

      {/* Right person */}
      <circle cx="268" cy="86" r="8.5" fill="#1E293B" />
      <path d="M254 102C254 96 260 94 268 94C276 94 282 97 282 104L280 132H256L254 102Z" fill="#93C5FD" />
      <path d="M256 132H267L264 182H254L256 132Z" fill="#F59E0B" />
      <path d="M268 132H280L278 182H268L268 132Z" fill="#F59E0B" />

      {/* Ground shadow */}
      <ellipse cx="180" cy="196" rx="120" ry="7" fill="#DCE6F7" />
    </svg>
  );
}

export function UnauthorizedPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 dark:bg-[#070B1A] px-4 py-10">
      <div className="w-full max-w-md text-center space-y-5">
        <AccessDeniedIllustration />

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Access Restricted
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            You don&apos;t have permission to view this page. Go to your dashboard or home page.
          </p>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            to={user ? getDashboardPathForRole(user?.role) : "/login"}
            className="inline-flex items-center gap-2 rounded-xl bg-[#EE3B2B] hover:bg-[#D62F20] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors"
          >
            Go Back
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111834] px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
