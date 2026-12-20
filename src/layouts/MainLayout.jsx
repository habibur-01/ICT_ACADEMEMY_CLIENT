import { Outlet, useLocation } from "react-router-dom";
import S from "../data/content";
import { Navbar } from "../components/navbar/Navbar";
import { ToTop } from "../components/ToTop";

export function MainLayout() {
  const { pathname } = useLocation();

  const showFooter =
    pathname === "/" ||
    pathname === "/courses" ||
    pathname === "/privacy" ||
    pathname === "/refund" ||
    pathname.startsWith("/course/");

  return (
    <div className="h-100vh flex flex-col overflow-hidden">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      {showFooter && (
        <div
          className="mt-auto"
          dangerouslySetInnerHTML={{ __html: S.footer }}
        />
      )}
      <ToTop lift={showFooter} />
    </div>
  );
}
