import { Outlet } from "react-router-dom";
import AdminSidebar from "../components/navbar/AdminSidebar";
import AdminTopbar from "../components/navbar/AdminTopbar";

export default function AdminLayout() {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-bg font-sans">
      <AdminSidebar />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <AdminTopbar />

        <main className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
          <div className="p-4 sm:p-6 lg:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}