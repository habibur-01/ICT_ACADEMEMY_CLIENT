import { Outlet } from "react-router-dom";
import AdminTopbar from "../components/navbar/AdminTopbar";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import AdminSidebar from "../components/navbar/AdminSidebar";
import { useState } from "react";

export default function AdminLayout() {
  const { dk, tog } = useTheme();
  const { logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-bg font-sans">
      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <AdminTopbar onThemeToggle={tog} isDark={dk} onLogout={logout} onMenuClick={() => setSidebarOpen(true)} />

        <main className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
          <div className="p-4 sm:p-6 lg:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}