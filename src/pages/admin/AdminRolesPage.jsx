import { useEffect, useState } from "react";
import { Check, KeyRound, Loader2, Minus, ShieldCheck, X } from "lucide-react";
import { api } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { SelectField } from "../../components/ui";
import { errorToast, successToast } from "../../utils/alert";

const ADMIN_ROUTE_FEATURES = [
  { key: "dashboard", label: "Dashboard Overview (/admin)" },
  { key: "courses", label: "All Courses (/admin/courses)" },
  { key: "batches", label: "Batches (/admin/courses/batches)" },
  { key: "categories", label: "Categories (/admin/courses/categories)" },
  { key: "modules", label: "Modules (/admin/courses/modules)" },
  { key: "lessons", label: "Lessons (/admin/courses/lessons)" },
  { key: "students", label: "All Students (/admin/students)" },
  { key: "enrollments", label: "Enrollments (/admin/students/enrollments)" },
  { key: "instructors", label: "Instructors (/admin/instructors)" },
  {
    key: "instructor-assignments",
    label: "Assign Course & Batch (/admin/instructors/assignments)",
  },
  { key: "exams", label: "Exams & Quizzes (/admin/exams*)" },
  { key: "assignments", label: "Assignments (/admin/assignments)" },
  { key: "certificates", label: "Certificates (/admin/certificates*)" },
  { key: "payments", label: "Payments & Transactions (/admin/payments)" },
  { key: "coupons", label: "Coupons (/admin/coupons)" },
  { key: "support", label: "Messages & Support (/admin/support)" },
  { key: "announcements", label: "Announcements (/admin/announcements)" },
  { key: "reports", label: "Reports & Analytics (/admin/reports)" },
  { key: "cms", label: "CMS / Homepage (/admin/cms)" },
  { key: "roles", label: "Admin & Roles (/admin/roles)" },
  { key: "activity-logs", label: "Activity Logs (/admin/activity-logs)" },
];

const PERMISSION_MATRIX = [
  {
    module: "Courses",
    capability: "Browse & enroll in courses",
    student: true,
    teacher: true,
    admin: true,
  },
  {
    module: "Courses",
    capability: "Create/edit courses, batches, categories, modules & lessons",
    student: false,
    teacher: false,
    admin: true,
  },
  {
    module: "Students",
    capability: "View own profile, progress & attendance",
    student: true,
    teacher: false,
    admin: true,
  },
  {
    module: "Students",
    capability: "Approve payments & manage all enrollments",
    student: false,
    teacher: false,
    admin: true,
  },
  {
    module: "Exams",
    capability: "Take MCQ exams & view own attempts",
    student: true,
    teacher: true,
    admin: true,
  },
  {
    module: "Exams",
    capability: "Create/manage batch exams & evaluate submissions",
    student: false,
    teacher: true,
    admin: true,
  },
  {
    module: "Certificates",
    capability: "Issue, revoke & configure automated certificate templates",
    student: false,
    teacher: false,
    admin: true,
  },
  {
    module: "Finance",
    capability: "Configure gateways, coupons & revenue analytics",
    student: false,
    teacher: false,
    admin: true,
  },
  {
    module: "System",
    capability: "Manage CMS, staff route permissions & audit activity logs",
    student: false,
    teacher: false,
    admin: true,
  },
];

export function AdminRolesPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const [permTarget, setPermTarget] = useState(null);
  const [fullAccess, setFullAccess] = useState(true);
  const [selectedKeys, setSelectedKeys] = useState([]);

  useEffect(() => {
    let active = true;
    api
      .get("/api/admin/users")
      .then((res) => {
        if (!active) return;
        const list = res.data?.data ?? res.data;
        setUsers(Array.isArray(list) ? list : []);
      })
      .catch((err) => {
        errorToast(err?.response?.data?.message || "Failed to load accounts.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleRoleChange = async (target, nextRole) => {
    if (target.role === nextRole) return;
    if (currentUser && target.id === currentUser.id && nextRole !== "admin") {
      errorToast("You cannot demote your own active admin account.");
      return;
    }
    setBusyId(target.id);
    try {
      const { data } = await api.patch(`/api/admin/users/${target.id}/role`, {
        role: nextRole,
      });
      const updated = data?.data ?? data;
      setUsers((prev) =>
        prev.map((u) => (u.id === target.id ? { ...u, ...updated } : u))
      );
      successToast(`${target.name || target.email} is now ${nextRole}`);
    } catch (err) {
      errorToast(err?.response?.data?.message || "Failed to update role.");
    } finally {
      setBusyId(null);
    }
  };

  const openPermissionsModal = (target) => {
    setPermTarget(target);
    if (Array.isArray(target.permissions)) {
      setFullAccess(false);
      setSelectedKeys(target.permissions);
    } else {
      setFullAccess(true);
      setSelectedKeys(ADMIN_ROUTE_FEATURES.map((f) => f.key));
    }
  };

  const toggleFeatureKey = (key) => {
    setSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const savePermissions = async () => {
    if (!permTarget) return;
    setBusyId(permTarget.id);
    try {
      const { data } = await api.patch(
        `/api/admin/users/${permTarget.id}/role`,
        {
          permissions: fullAccess ? null : selectedKeys,
        }
      );
      const updated = data?.data ?? data;
      setUsers((prev) =>
        prev.map((u) => (u.id === permTarget.id ? { ...u, ...updated } : u))
      );
      successToast("Route permissions updated");
      setPermTarget(null);
    } catch (err) {
      errorToast(
        err?.response?.data?.message || "Failed to update permissions."
      );
    } finally {
      setBusyId(null);
    }
  };

  const renderCell = (allowed) =>
    allowed ? (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--ok)]/15 text-[var(--ok)]">
        <Check className="h-3.5 w-3.5" />
      </span>
    ) : (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--bd)]/50 text-[var(--mu)]">
        <Minus className="h-3.5 w-3.5" />
      </span>
    );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
          Admin & Role Permissions
        </h1>
        <p className="mt-1 text-sm text-[var(--mu)]">
          Assign user roles and configure which admin feature routes each staff
          account can access.
        </p>
      </div>

      {/* Role Capability Matrix */}
      <section className="overflow-hidden rounded-2xl border border-[var(--bd)] bg-[var(--cd)]">
        <div className="flex items-center gap-2 border-b border-[var(--bd)] px-6 py-4">
          <ShieldCheck className="h-5 w-5 text-[var(--ok)]" />
          <h2 className="text-base font-bold text-[var(--tx)]">
            Role Capability Matrix
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
                <th className="px-5 py-3">Module</th>
                <th className="px-4 py-3">Capability</th>
                <th className="px-4 py-3 text-center">Student</th>
                <th className="px-4 py-3 text-center">Teacher</th>
                <th className="px-5 py-3 text-center">Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--bd)]">
              {PERMISSION_MATRIX.map((row) => (
                <tr key={row.capability} className="hover:bg-[var(--bg)]/50">
                  <td className="px-5 py-3 text-xs font-bold text-[var(--tx)]">
                    {row.module}
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--mu)]">
                    {row.capability}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {renderCell(row.student)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    {renderCell(row.teacher)}
                  </td>
                  <td className="px-5 py-3 text-center">
                    {renderCell(row.admin)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Role & Route Access Table */}
      <section className="overflow-hidden rounded-2xl border border-[var(--bd)] bg-[var(--cd)]">
        <div className="border-b border-[var(--bd)] px-6 py-4">
          <h2 className="text-base font-bold text-[var(--tx)]">
            Account Role & Staff Route Access ({users.length})
          </h2>
          <p className="mt-0.5 text-xs text-[var(--mu)]">
            Assign roles and customize feature route permissions for admin staff
            accounts.
          </p>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 p-10 text-sm text-[var(--mu)]">
            <Loader2 className="h-4 w-4 animate-spin text-[var(--ok)]" />
            Loading accounts…
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
                  <th className="px-5 py-3">User</th>
                  <th className="px-4 py-3">Current Role</th>
                  <th className="px-4 py-3">Route Access</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--bd)]">
                {users.map((u) => {
                  const isSelf = currentUser?.id === u.id;
                  const permLabel =
                    u.role !== "admin"
                      ? "Role default"
                      : Array.isArray(u.permissions)
                        ? `${u.permissions.length} feature(s)`
                        : "Full Access";

                  return (
                    <tr key={u.id} className="hover:bg-[var(--bg)]/50">
                      <td className="px-5 py-3">
                        <p className="font-semibold text-[var(--tx)]">
                          {u.name || "User"}{" "}
                          {isSelf && (
                            <span className="ml-1 text-[10px] font-bold text-[var(--ok)]">
                              (You)
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] text-[var(--mu)]">
                          {u.email}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize ${
                            u.role === "admin"
                              ? "border-[var(--pr)]/30 bg-[var(--pr)]/10 text-[var(--pr)]"
                              : u.role === "teacher"
                                ? "border-[var(--ac)]/30 bg-[var(--ac)]/10 text-[var(--ac)]"
                                : "border-[var(--ok)]/30 bg-[var(--ok)]/10 text-[var(--ok)]"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-[var(--mu)]">
                        {permLabel}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          {u.role === "admin" && (
                            <button
                              type="button"
                              onClick={() => openPermissionsModal(u)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[var(--bd)] px-2.5 py-1.5 text-xs font-semibold text-[var(--tx)] hover:bg-[var(--bg)]"
                            >
                              <KeyRound className="h-3.5 w-3.5 text-[var(--ac)]" />
                              Routes
                            </button>
                          )}
                          <SelectField
                            value={u.role}
                            disabled={busyId === u.id}
                            aria-label={`Assign role for ${u.name}`}
                            onChange={(val) => handleRoleChange(u, val)}
                            className="inline-block min-w-[115px] text-left"
                            buttonClassName="py-1.5 text-xs font-semibold"
                            options={[
                              { value: "student", label: "Student" },
                              { value: "teacher", label: "Teacher" },
                              { value: "admin", label: "Admin" },
                            ]}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Route Access Permissions Modal */}
      {permTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setPermTarget(null)}
          />
          <div className="relative z-10 w-full max-w-2xl rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--bd)] pb-3">
              <div>
                <h3 className="text-base font-bold text-[var(--tx)]">
                  Staff Feature & Route Access
                </h3>
                <p className="text-xs text-[var(--mu)]">
                  {permTarget.name} ({permTarget.email})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPermTarget(null)}
                className="rounded-lg p-1 text-[var(--mu)] hover:text-[var(--tx)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--bd)] bg-[var(--bg)]/60 p-3 text-xs font-bold text-[var(--tx)]">
              <input
                type="checkbox"
                checked={fullAccess}
                onChange={(e) => setFullAccess(e.target.checked)}
              />
              Full Super-Admin Access (All Admin Routes)
            </label>

            {!fullAccess && (
              <div className="grid max-h-[50vh] grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
                {ADMIN_ROUTE_FEATURES.map((feat) => (
                  <label
                    key={feat.key}
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--bd)] p-2.5 text-xs text-[var(--tx)] hover:bg-[var(--bg)]"
                  >
                    <input
                      type="checkbox"
                      checked={selectedKeys.includes(feat.key)}
                      onChange={() => toggleFeatureKey(feat.key)}
                    />
                    <span>{feat.label}</span>
                  </label>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-2 border-t border-[var(--bd)] pt-4">
              <button
                type="button"
                onClick={() => setPermTarget(null)}
                className="rounded-lg border border-[var(--bd)] px-4 py-2 text-xs font-semibold text-[var(--tx)]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId === permTarget.id}
                onClick={savePermissions}
                className="rounded-lg bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {busyId === permTarget.id ? "Saving..." : "Save Route Access"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
