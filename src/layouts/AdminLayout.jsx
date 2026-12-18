import { Outlet } from "react-router-dom";
import AdminSidebar from "../components/navbar/AdminSidebar";

export default function AdminLayout() {
  return (
    <div className="dash h-screen min-h-dvh overflow-hidden">
      <div className="sd h-[calc(100vh-68px)]">
        <AdminSidebar />
      </div>

      <main className="mn overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
