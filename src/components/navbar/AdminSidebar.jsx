
import { NavLink } from "react-router-dom";

const links = [
  { to: "/admin", label: "📊 Overview", end: true },
  { to: "/admin/courses", label: "📚 কোর্স" },
  { to: "/admin/exams", label: "📝 MCQ পরীক্ষা" },
  { to: "/admin/team", label: "👨‍🏫 শিক্ষক" },
  { to: "/admin/students", label: "👥 স্টুডেন্ট" },
  { to: "/admin/messages", label: "💬 মেসেজ" },
];

export default function AdminSidebar() {
  return (
    <aside className="h-full">
      <h3>Admin Panel</h3>

      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          className={({ isActive }) =>
            isActive ? "on" : ""
          }
        >
          {link.label}
        </NavLink>
      ))}
    </aside>
  );
}
