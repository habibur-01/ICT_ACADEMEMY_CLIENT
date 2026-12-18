import { Outlet } from "react-router-dom";
import AdminSidebar from "../components/navbar/AdminSidebar";

export default function AdminLayout() {
  return (
    <div className="dash overflow-hidden">
      <div className="sd">
        <AdminSidebar />
      </div>

      <main className="mn overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
