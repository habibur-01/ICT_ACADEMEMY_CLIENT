import { useMemo, useState } from "react";
import { Loader2, Search, Users } from "lucide-react";
import { useInstructors } from "../../hooks/useCourses";
import {
  InstructorCard,
  InstructorDetailModal,
} from "../../components/InstructorCard";

export function InstructorsPage() {
  const { data: instructors = [], isLoading } = useInstructors();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [selected, setSelected] = useState(null);

  const roles = useMemo(() => {
    const set = new Set(instructors.map((i) => i.role).filter(Boolean));
    return ["all", ...Array.from(set)];
  }, [instructors]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return instructors.filter((i) => {
      if (roleFilter !== "all" && i.role !== roleFilter) return false;
      if (!q) return true;
      return (
        i.name?.toLowerCase().includes(q) ||
        i.role?.toLowerCase().includes(q) ||
        i.expertise?.toLowerCase().includes(q) ||
        i.bio?.toLowerCase().includes(q)
      );
    });
  }, [instructors, search, roleFilter]);

  return (
    <div className="min-h-screen bg-[var(--bg)] py-12 px-4">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Clean Editorial Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[var(--bd)] pb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ac)]/10 px-3 py-1 text-xs font-bold text-[var(--ac)]">
              <Users className="h-3.5 w-3.5" />
              {instructors.length} Expert Instructors
            </span>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--tx)]">
              আমাদের অভিজ্ঞ শিক্ষক প্যানেল
            </h1>
            <p className="mt-1 text-sm text-[var(--mu)]">
              যেকোনো শিক্ষকের কার্ডে ক্লিক করে বিস্তারিত অভিজ্ঞতা ও বায়ো দেখুন।
            </p>
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--mu)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, designation, experience..."
              className="w-full rounded-xl border border-[var(--bd)] bg-[var(--cd)] py-2.5 pl-10 pr-4 text-sm text-[var(--tx)] placeholder:text-[var(--mu)] outline-none focus:border-[var(--ac)]"
            />
          </div>
        </div>

        {roles.length > 2 && (
          <div className="flex flex-wrap items-center gap-2">
            {roles.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  roleFilter === r
                    ? "bg-[var(--ac)] text-white"
                    : "border border-[var(--bd)] bg-[var(--cd)] text-[var(--mu)] hover:text-[var(--tx)]"
                }`}
              >
                {r === "all" ? "All Faculty" : r}
              </button>
            ))}
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center py-20 text-sm text-[var(--mu)]">
            <Loader2 className="h-5 w-5 animate-spin mr-2 text-[var(--ac)]" />
            Loading instructors…
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-12 text-center">
            <Users className="h-10 w-10 text-[var(--mu)] mx-auto mb-2" />
            <p className="text-base font-bold text-[var(--tx)]">
              No instructors found
            </p>
            <p className="mt-1 text-xs text-[var(--mu)]">
              Try clearing your search or filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((inst, idx) => (
              <InstructorCard
                key={inst.id}
                index={idx}
                instructor={inst}
                onSelect={setSelected}
              />
            ))}
          </div>
        )}
      </div>

      <InstructorDetailModal
        instructor={selected}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}
