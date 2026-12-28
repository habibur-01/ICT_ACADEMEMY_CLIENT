import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, CheckCheck, Loader2 } from "lucide-react";
import { api } from "../../api/client";
import { SelectField } from "../../components/ui";
import { errorToast, successToast } from "../../utils/alert";

const getErrMsg = (err, fallback) =>
  err?.response?.data?.message || err?.message || fallback;

export function TeacherAttendancePage() {
  const { classId: routeClassId } = useParams();
  const [searchParams] = useSearchParams();
  const initialClassId = routeClassId || searchParams.get("classId") || "";

  const [courses, setCourses] = useState([]);
  const [classes, setClasses] = useState([]);
  const [courseFilter, setCourseFilter] = useState("all");
  const [selectedClassId, setSelectedClassId] = useState(initialClassId);
  const [roster, setRoster] = useState([]);
  const [liveClassInfo, setLiveClassInfo] = useState(null);
  const [loadingClasses, setLoadingClasses] = useState(true);
  const [loadingRoster, setLoadingRoster] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (routeClassId) {
      setSelectedClassId(String(routeClassId));
    }
  }, [routeClassId]);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get("/api/teacher/courses"),
      api.get("/api/teacher/live-classes"),
    ])
      .then(([cRes, lRes]) => {
        if (!active) return;
        const cList = cRes.data?.data ?? cRes.data ?? [];
        const lList = lRes.data?.data ?? lRes.data ?? [];
        const cArr = Array.isArray(cList) ? cList : [];
        const lArr = Array.isArray(lList) ? lList : [];
        setCourses(cArr);
        setClasses(lArr);
        if (initialClassId) {
          const matched = lArr.find((c) => String(c.id) === String(initialClassId));
          if (matched?.course_id) {
            setCourseFilter(String(matched.course_id));
          }
        } else if (lArr.length > 0) {
          setSelectedClassId(String(lArr[0].id));
        }
      })
      .catch((err) => {
        if (active) errorToast(getErrMsg(err, "Failed to load courses or live classes."));
      })
      .finally(() => {
        if (active) setLoadingClasses(false);
      });
    return () => {
      active = false;
    };
  }, [initialClassId]);

  const filteredClasses = useMemo(() => {
    if (courseFilter === "all") return classes;
    return classes.filter((cls) => String(cls.course_id) === String(courseFilter));
  }, [classes, courseFilter]);

  useEffect(() => {
    if (!selectedClassId) {
      setRoster([]);
      setLiveClassInfo(null);
      return;
    }
    let active = true;
    setLoadingRoster(true);
    api
      .get(`/api/teacher/live-classes/${selectedClassId}/attendance`)
      .then((res) => {
        if (!active) return;
        const payload = res.data?.data ?? res.data ?? {};
        setLiveClassInfo(payload.liveClass || null);
        setRoster(Array.isArray(payload.roster) ? payload.roster : []);
      })
      .catch((err) => {
        if (active) {
          setRoster([]);
          errorToast(getErrMsg(err, "Failed to load attendance roster."));
        }
      })
      .finally(() => {
        if (active) setLoadingRoster(false);
      });
    return () => {
      active = false;
    };
  }, [selectedClassId]);

  const handleCourseChange = (nextCourse) => {
    setCourseFilter(nextCourse);
    const nextList =
      nextCourse === "all"
        ? classes
        : classes.filter((cls) => String(cls.course_id) === String(nextCourse));
    setSelectedClassId(nextList[0] ? String(nextList[0].id) : "");
  };

  const handleMarkSingle = async (userId, status) => {
    if (!selectedClassId) return;
    setSaving(true);
    try {
      const res = await api.post(
        `/api/teacher/live-classes/${selectedClassId}/attendance`,
        { records: [{ user_id: userId, status }] }
      );
      const payload = res.data?.data ?? res.data ?? {};
      if (Array.isArray(payload.roster)) setRoster(payload.roster);
      successToast(`Marked ${status}.`);
    } catch (err) {
      errorToast(getErrMsg(err, "Failed to save attendance."));
    } finally {
      setSaving(false);
    }
  };

  const handleMarkAllPresent = async () => {
    if (!selectedClassId || roster.length === 0) return;
    setSaving(true);
    try {
      const res = await api.post(
        `/api/teacher/live-classes/${selectedClassId}/attendance`,
        {
          records: roster.map((r) => ({ user_id: r.user_id, status: "present" })),
        }
      );
      const payload = res.data?.data ?? res.data ?? {};
      if (Array.isArray(payload.roster)) setRoster(payload.roster);
      successToast("Marked all students present.");
    } catch (err) {
      errorToast(getErrMsg(err, "Failed to mark all present."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--bd)] pb-4">
        <div>
          <Link
            to="/teacher/live-classes"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ac)] hover:underline mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Live Class Schedule
          </Link>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
            Course & Batch Attendance
          </h1>
          <p className="mt-1 text-sm text-[var(--mu)]">
            Select your assigned course and live class session to mark Present, Late, or Absent.
          </p>
        </div>

        {roster.length > 0 && (
          <button
            type="button"
            onClick={handleMarkAllPresent}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 px-4 py-2 text-xs font-semibold text-white"
          >
            <CheckCheck className="h-4 w-4" />
            Mark All Present
          </button>
        )}
      </div>

      {!loadingClasses && (courses.length > 0 || classes.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-3xl">
          <SelectField
            label="Course"
            labelClassName="text-xs font-semibold text-[var(--tx)]"
            value={courseFilter}
            onChange={handleCourseChange}
            searchable
            searchPlaceholder="Search assigned course..."
            options={[
              { value: "all", label: "All Assigned Courses" },
              ...courses.map((c) => ({ value: String(c.id), label: c.title })),
            ]}
          />
          <SelectField
            label="Live Class Session"
            labelClassName="text-xs font-semibold text-[var(--tx)]"
            value={selectedClassId}
            onChange={setSelectedClassId}
            searchable
            searchPlaceholder="Search session..."
            placeholder={filteredClasses.length === 0 ? "No sessions for this course" : "Select session..."}
            options={filteredClasses.map((cls) => ({
              value: String(cls.id),
              label: `${cls.title} — ${cls.course?.title || "Course"}${cls.batch?.name ? ` (${cls.batch.name})` : ""}`,
            }))}
          />
        </div>
      )}

      {loadingClasses || loadingRoster ? (
        <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
          <Loader2 className="h-4 w-4 animate-spin text-[var(--ac)]" />
          Loading attendance…
        </div>
      ) : filteredClasses.length === 0 ? (
        <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-10 text-center text-sm text-[var(--mu)]">
          No live class schedules found for the selected course.
        </div>
      ) : roster.length === 0 ? (
        <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-10 text-center text-sm text-[var(--mu)]">
          No active enrolled students found for {liveClassInfo?.course?.title || "this class"}.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[var(--bd)] bg-[var(--cd)]">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
                <th className="px-5 py-3.5">Student</th>
                <th className="px-4 py-3.5">Email</th>
                <th className="px-4 py-3.5">Current Status</th>
                <th className="px-5 py-3.5 text-right">Mark Attendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--bd)]">
              {roster.map((rec) => (
                <tr key={rec.user_id}>
                  <td className="px-5 py-3.5 font-semibold text-[var(--tx)]">
                    {rec.name}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[var(--mu)]">
                    {rec.email}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                        rec.status === "present"
                          ? "bg-emerald-50 text-emerald-700"
                          : rec.status === "late"
                            ? "bg-amber-50 text-amber-700"
                            : rec.status === "absent"
                              ? "bg-rose-50 text-rose-700"
                              : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {rec.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {["present", "late", "absent"].map((st) => (
                        <button
                          key={st}
                          type="button"
                          disabled={saving}
                          onClick={() => handleMarkSingle(rec.user_id, st)}
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize transition-colors ${
                            rec.status === st
                              ? st === "present"
                                ? "bg-emerald-600 text-white"
                                : st === "late"
                                  ? "bg-amber-500 text-white"
                                  : "bg-rose-600 text-white"
                              : "bg-slate-100 dark:bg-[#182246] text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
