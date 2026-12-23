import { Outlet, useLocation } from "react-router-dom";
import S from "../data/content";
import { Navbar } from "../components/navbar/Navbar";
import { ToTop } from "../components/ToTop";
import Footer from "../components/footer/Footer";
import { CartDrawer } from "../components/CartDrawer";

export function MainLayout() {
  const { pathname } = useLocation();

  const showFooter =
    pathname === "/" ||
    pathname === "/courses" ||
    pathname === "/privacy" ||
    pathname === "/refund" ||
    pathname.startsWith("/course/");

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />

      <ToTop lift={showFooter} />
      <CartDrawer />
    </div>
  );
}
