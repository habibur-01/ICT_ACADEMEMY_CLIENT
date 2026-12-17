import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { api } from "./api/client";
import { useReveal } from "./hooks/useReveal";
import { MainLayout } from "./layouts/MainLayout";
import { AppRoutes } from "./routes/AppRoutes";

export default function App() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useReveal();

  useEffect(() => {
    scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    window.go = (r) => {
      navigate(r === "home" ? "/" : "/" + r);
    };
    window.toCt = () => {
      const e = document.getElementById("ct");
      if (e) e.scrollIntoView({ behavior: "smooth" });
      else {
        navigate("/");
        setTimeout(window.toCt, 300);
      }
    };
    window.sendMsg = () => {
      const v = (i) => document.getElementById(i).value.trim(),
        r = document.getElementById("cmr");
      api("/contact", "POST", {
        name: v("cm1"),
        phone: v("cm2"),
        msg: v("cm3"),
      })
        .then(() => {
          r.textContent = "ধন্যবাদ! আমরা শিগগির যোগাযোগ করব।";
          r.style.color = "var(--ok)";
        })
        .catch((x) => {
          r.textContent = x.message;
          r.style.color = "var(--pr)";
        });
    };
  }, [navigate]);

  return (
    <MainLayout>
      <AppRoutes />
    </MainLayout>
  );
}
