import { useEffect, useMemo, useState } from "react";
import { Loader2, Search, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { assignUserRole, fetchAllUsers, updateUserTrack } from "../../services/lmsService";
import { FormInput, SelectField } from "../../components/ui";
export function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingUid, setUpdatingUid] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [trackFilter, setTrackFilter] = useState("all");
  useEffect(() => {
    let active = true;
    fetchAllUsers().then((list) => {
      if (active) setUsers(list);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);
  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (trackFilter !== "all" && u.track !== trackFilter) return false;
      if (!q) return true;
      return u.displayName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || (u.institution ?? "").toLowerCase().includes(q);
    });
  }, [
    users,
    searchQuery,
    roleFilter,
    trackFilter
  ]);
  const counts = useMemo(() => ({
    all: users.length,
    student: users.filter((u) => u.role === "student").length,
    teacher: users.filter((u) => u.role === "teacher").length,
    admin: users.filter((u) => u.role === "admin").length
  }), [users]);
  const handleRoleChange = async (target, newRole) => {
    if (target.role === newRole) return;
    if (currentUser?.uid === target.uid && newRole !== "admin") {
      setFeedback({
        type: "err",
        text: "For safety, you cannot remove admin access from your own active account."
      });
      return;
    }
    setUpdatingUid(target.uid);
    setFeedback(null);
    try {
      await assignUserRole(target, newRole);
      setUsers((prev) => prev.map((u) => u.uid === target.uid ? {
        ...u,
        role: newRole
      } : u));
      setFeedback({
        type: "ok",
        text: `Updated ${target.displayName}'s role to ${newRole}.`
      });
    } catch {
      setFeedback({
        type: "err",
        text: "Role update failed. Please verify admin permissions and retry."
      });
    } finally {
      setUpdatingUid(null);
    }
  };
  const handleTrackChange = async (target, newTrack) => {
    if (target.track === newTrack) return;
    setUpdatingUid(target.uid);
    setFeedback(null);
    try {
      await updateUserTrack(target, newTrack);
      setUsers((prev) => prev.map((u) => u.uid === target.uid ? {
        ...u,
        track: newTrack
      } : u));
      setFeedback({
        type: "ok",
        text: `Updated ${target.displayName}'s track to ${newTrack}.`
      });
    } catch {
      setFeedback({
        type: "err",
        text: "Track update failed. Please retry."
      });
    } finally {
      setUpdatingUid(null);
    }
  };
  const roleColor = (role) => {
    if (role === "admin") return "text-[var(--ok)] bg-[var(--ok)]/10 border-[var(--ok)]/30";
    if (role === "teacher") return "text-[var(--ac)] bg-[var(--ac)]/10 border-[var(--ac)]/30";
    return "text-[var(--tx)] bg-[var(--bg)] border-[var(--bd)]";
  };
  return <div className="space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
          Users & RBAC Roles
        </h1>
        <p className="mt-1 text-sm text-[var(--mu)]">
          Search accounts, assign Student/Teacher/Admin roles atomically, and update tracks.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold tabular-nums">
        <span className="rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-3 py-1.5 text-[var(--tx)]">
          Total: {counts.all}
        </span>
        <span className="rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-3 py-1.5 text-[var(--mu)]">
          Students: {counts.student}
        </span>
        <span className="rounded-lg border border-[var(--ac)]/30 bg-[var(--ac)]/10 px-3 py-1.5 text-[var(--ac)]">
          Teachers: {counts.teacher}
        </span>
        <span className="rounded-lg border border-[var(--ok)]/30 bg-[var(--ok)]/10 px-3 py-1.5 text-[var(--ok)]">
          Admins: {counts.admin}
        </span>
      </div>
    </div>

    {/* Filters */}
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-3.5">
      <FormInput
        type="search"
        icon={Search}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Search name, email, or institution…"
        containerClassName="flex-1 min-w-[220px]"
        className="h-10 rounded-lg"
      />

      <SelectField
        value={roleFilter}
        onChange={setRoleFilter}
        aria-label="Filter by role"
        className="min-w-[130px]"
        buttonClassName="py-2 text-xs font-semibold"
        options={[
          { value: "all", label: "All Roles" },
          { value: "student", label: "Students" },
          { value: "teacher", label: "Teachers" },
          { value: "admin", label: "Admins" },
        ]}
      />

      <SelectField
        value={trackFilter}
        onChange={setTrackFilter}
        aria-label="Filter by track"
        className="min-w-[135px]"
        buttonClassName="py-2 text-xs font-semibold"
        options={[
          { value: "all", label: "All Tracks" },
          { value: "SSC", label: "SSC" },
          { value: "HSC", label: "HSC" },
          { value: "Admission", label: "Admission" },
        ]}
      />
    </div>

    {feedback && <div className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${feedback.type === "ok" ? "bg-[var(--ok)]/10 border-[var(--ok)]/30 text-[var(--ok)]" : "bg-[var(--pr)]/10 border-[var(--pr)]/30 text-[var(--pr)]"}`}>
      {feedback.text}
    </div>}

    {loading ? <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
      <Loader2 className="h-4 w-4 animate-spin text-[var(--ok)]" />
      Loading users…
    </div> : filteredUsers.length === 0 ? <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-10 text-center text-sm text-[var(--mu)]">
      No users match the current search or filters.
    </div> : <div className="overflow-x-auto rounded-2xl border border-[var(--bd)] bg-[var(--cd)]">
      <table className="w-full min-w-[740px] text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
            <th className="px-5 py-3.5">User</th>
            <th className="px-4 py-3.5">Email</th>
            <th className="px-4 py-3.5">Track</th>
            <th className="px-4 py-3.5">Current Role</th>
            <th className="px-5 py-3.5 text-right">Assign Role</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--bd)]">
          {filteredUsers.map((u) => {
            const isSelf = currentUser?.uid === u.uid;
            return <tr key={u.uid} className="hover:bg-[var(--bg)]/50 transition-colors">
              <td className="px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="font-semibold text-[var(--tx)]">{u.displayName}</span>
                  {isSelf && <span className="inline-flex items-center gap-1 rounded border border-[var(--ok)]/30 bg-[var(--ok)]/10 px-1.5 py-0.5 text-[10px] font-bold text-[var(--ok)]">
                    <ShieldCheck className="h-3 w-3" />
                    You
                  </span>}
                </div>
                {u.institution && <p className="text-[11px] text-[var(--mu)] mt-0.5">{u.institution}</p>}
              </td>
              <td className="px-4 py-3.5 text-xs text-[var(--mu)]">{u.email}</td>
              <td className="px-4 py-3.5">
                <SelectField
                  value={u.track}
                  disabled={updatingUid === u.uid}
                  aria-label={`Track for ${u.displayName}`}
                  onChange={(val) => handleTrackChange(u, val)}
                  className="min-w-[115px]"
                  buttonClassName="py-1 text-xs font-semibold"
                  options={[
                    { value: "SSC", label: "SSC" },
                    { value: "HSC", label: "HSC" },
                    { value: "Admission", label: "Admission" },
                  ]}
                />
              </td>
              <td className="px-4 py-3.5">
                <span className={`inline-block rounded-md border px-2 py-0.5 text-xs font-semibold capitalize ${roleColor(u.role)}`}>
                  {u.role}
                </span>
              </td>
              <td className="px-5 py-3.5 text-right">
                <div className="inline-flex items-center gap-2">
                  {updatingUid === u.uid && <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--ok)]" />}
                  <SelectField
                    value={u.role}
                    disabled={updatingUid === u.uid}
                    aria-label={`Role for ${u.displayName}`}
                    onChange={(val) => handleRoleChange(u, val)}
                    className="min-w-[115px] text-left"
                    buttonClassName="py-1.5 text-xs font-semibold"
                    options={[
                      { value: "student", label: "Student" },
                      { value: "teacher", label: "Teacher" },
                      { value: "admin", label: "Admin" },
                    ]}
                  />
                </div>
              </td>
            </tr>;
          })}
        </tbody>
      </table>
    </div>}
  </div>;
}
