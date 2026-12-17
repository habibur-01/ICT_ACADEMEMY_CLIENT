
import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useMyCourses } from "../../hooks/useCourses";
import { Sun, Moon } from "../Icons";
import { UserMenu } from "./UserMenu";

export function LoggedInNav({ user, dk, tog, onLogout }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const { data: mine } = useMyCourses();

  const [coursesOpen, setCoursesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  const dropRef = useRef(null);

  useEffect(() => {
    const onDoc = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setCoursesOpen(false);
      }
    };

    document.addEventListener("mousedown", onDoc);

    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const goCourseLevel = (lvl) => {
    window.flt = lvl;
    setCoursesOpen(false);
    navigate("/courses");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchOpen(false);
    navigate(`/courses${query.trim() ? `?search=${encodeURIComponent(query.trim())}` : ""}`);
  };

  const learningPath = user.role === "admin" ? "/admin" : "/dashboard";

  const enrolledCount = mine?.courses?.length || 0;
  const resultsCount = mine?.results?.length || 0;

  const linkCls = (active) =>
    `whitespace-nowrap text-[14px] transition-colors duration-200 ${
      active
        ? "font-bold text-white"
        : "font-medium text-slate-300 hover:text-white"
    }`;

  const iconBtn =
    "relative grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/10 bg-white/5 text-slate-200 transition-all duration-200 hover:border-white/20 hover:bg-white/10 hover:text-white";

  const dropdownItem =
    "flex w-full cursor-pointer items-center rounded-lg px-3 py-2.5 text-sm text-slate-200 transition-colors hover:bg-white/10 hover:text-white";

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0d1230] text-white shadow-lg shadow-slate-950/10">
      <div className="mx-auto grid h-[66px] max-w-[1160px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 sm:px-[18px]">

        {/* Brand */}
        <Link
          to="/"
          className="shrink-0 select-none text-[21px] font-extrabold tracking-tight text-white"
        >
          ICT<span className="text-[#ff5a55]">Academy</span>
        </Link>

        {/* Navigation */}
        <nav
          className="hidden items-center gap-6 lg:flex"
          aria-label="Primary navigation"
        >
          <Link
            className={linkCls(pathname === "/")}
            to="/"
          >
            Home
          </Link>

          {/* Courses Dropdown */}
          <div className="relative" ref={dropRef}>
            <button
              type="button"
              className={`inline-flex items-center gap-1 bg-transparent p-1 ${linkCls(
                pathname === "/courses" || pathname.startsWith("/course/")
              )}`}
              onClick={() => setCoursesOpen((v) => !v)}
              aria-expanded={coursesOpen}
            >
              Courses

              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`transition-transform duration-200 ${
                  coursesOpen ? "rotate-180" : ""
                }`}
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            {coursesOpen && (
              <div className="absolute left-0 top-[calc(100%+15px)] z-50 min-w-[200px] overflow-hidden rounded-xl border border-white/10 bg-[#171d3b] p-2 shadow-2xl shadow-black/30">
                {[
                  ["all", "All Courses"],
                  ["ssc", "SSC ICT"],
                  ["hsc", "HSC ICT"],
                  ["adm", "Admission ICT"],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    className={dropdownItem}
                    onClick={() => goCourseLevel(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <Link
            className={linkCls(pathname.startsWith("/exam/"))}
            to={learningPath}
          >
            Tests
          </Link>

          <Link
            className={linkCls(pathname === "/course-fees")}
            to="/courses"
          >
            Course Fees
          </Link>

          {/* My Learning */}
          <Link
            to={learningPath}
            className="inline-flex shrink-0 items-center gap-2.5 rounded-full border border-[#ff5a55]/70 bg-[#ff5a55]/10 py-1 pl-4 pr-1.5 text-sm font-semibold text-white transition-all hover:border-[#ff5a55] hover:bg-[#ff5a55]/20"
          >
            <span>
              {user.role === "admin" ? "Admin Panel" : "My Learning"}
            </span>

            <span className="grid h-7 w-7 place-items-center rounded-full bg-[#ff514b] text-white">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M7 17 17 7M7 7h10v10" />
              </svg>
            </span>
          </Link>
        </nav>

        {/* Right Side Actions */}
        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-2.5">

          {/* Search */}
          {searchOpen ? (
            <form
              onSubmit={handleSearch}
              className="flex items-center"
            >
              <input
                autoFocus
                className="w-32 rounded-full border border-white/15 bg-white/10 px-3 py-2 text-sm text-white outline-none placeholder:text-slate-400 focus:border-indigo-400 sm:w-40"
                placeholder="Search courses..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onBlur={() => !query && setSearchOpen(false)}
              />
            </form>
          ) : (
            <button
              type="button"
              className={iconBtn}
              onClick={() => setSearchOpen(true)}
              aria-label="Search courses"
              title="Search"
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </button>
          )}

          {/* Enrolled Courses */}
          <button
            type="button"
            className={iconBtn}
            onClick={() => navigate(learningPath)}
            aria-label="Enrolled courses"
            title="Enrolled courses"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="8" cy="21" r="1" />
              <circle cx="19" cy="21" r="1" />
              <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
            </svg>

            <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full border-2 border-[#0d1230] bg-[#ff514b] px-1 text-[10px] font-bold text-white">
              {enrolledCount}
            </span>
          </button>

          {/* User Profile */}
          <div className="shrink-0">
            <UserMenu
              user={user}
              badgeCount={user.role === "admin" ? "A" : resultsCount}
              onLogout={onLogout}
            />
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            className={iconBtn}
            onClick={tog}
            aria-label="Toggle theme"
            title={dk ? "Light mode" : "Dark mode"}
          >
            {dk ? <Sun /> : <Moon />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="flex items-center justify-center gap-6 border-t border-white/10 px-4 py-3 lg:hidden">
        <Link className={linkCls(pathname === "/")} to="/">
          Home
        </Link>

        <Link className={linkCls(pathname === "/courses")} to="/courses">
          Courses
        </Link>

        <Link className={linkCls(pathname.startsWith("/exam/"))} to={learningPath}>
          Tests
        </Link>

        <Link className={linkCls(pathname === "/course-fees")} to="/courses">
          Fees
        </Link>
      </div>
    </header>
  );
}
