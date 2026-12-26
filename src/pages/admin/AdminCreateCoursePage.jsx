import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, GraduationCap } from "lucide-react";
import { useAdminCourses } from "../../hooks/admin/useAdminCourses";
import CourseForm from "../../components/course/CourseForm";

export default function AdminCreateCoursePage() {
  const navigate = useNavigate();
  const { categoriesQuery, createCourse } = useAdminCourses();
  const categoryList = categoriesQuery.data || [];

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white px-6 py-5 shadow-xs">
          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-200">
              <GraduationCap size={22} />
            </div>
            <div>
              <p className="text-xs font-semibold text-indigo-600">
                Courses / New Course
              </p>
              <h1 className="text-xl font-bold text-slate-900">
                Create New Course
              </h1>
            </div>
          </div>

          <Link
            to="/admin/courses"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            <ArrowLeft size={15} />
            Back to Courses
          </Link>
        </div>

        <CourseForm
          categories={categoryList}
          isPending={createCourse.isPending}
          onCancel={() => navigate("/admin/courses")}
          onSubmit={(values, options) => {
            createCourse.mutate(values, {
              ...options,
              onSuccess: (...args) => {
                options?.onSuccess?.(...args);
                navigate("/admin/courses");
              },
            });
          }}
        />
      </div>
    </div>
  );
}
