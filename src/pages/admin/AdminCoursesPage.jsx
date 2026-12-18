import { useMemo, useState } from "react";
import {
  Plus,
  SlidersHorizontal,
  FileDown,
  Search,
  X,
} from "lucide-react";
import { useAdminCourses } from "../../hooks/admin/useAdminCourses";
import CourseForm from "../../components/course/CourseForm";
import CourseTable from "../../components/course/CourseTable";



export default function AdminCoursesPage() {
  const {
    coursesQuery,
    createCourse,
    updateCourseImage,
    deleteCourse,
  } = useAdminCourses();

  const courses = coursesQuery.data || [];

  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    status: "all",
    price: "all",
    category: "all",
  });

  const categories = useMemo(() => {
    return [
      ...new Set(
        courses
          .map((course) => course.category || course.level)
          .filter(Boolean)
      ),
    ];
  }, [courses]);

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const title = course.title?.toLowerCase() || "";
      const status = (course.status || "active").toLowerCase();
      const price = Number(course.price || 0);
      const category = course.category || course.level || "";

      const matchesSearch = title.includes(search.toLowerCase());

      const matchesStatus =
        filters.status === "all" || status === filters.status;

      const matchesPrice =
        filters.price === "all" ||
        (filters.price === "free" && price === 0) ||
        (filters.price === "paid" && price > 0);

      const matchesCategory =
        filters.category === "all" || category === filters.category;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPrice &&
        matchesCategory
      );
    });
  }, [courses, search, filters]);

  const activeCourses = courses.filter(
    (course) => (course.status || "active").toLowerCase() === "active"
  ).length;

  const pendingCourses = courses.filter(
    (course) => (course.status || "").toLowerCase() === "pending"
  ).length;

  const upcomingCourses = courses.filter(
    (course) => (course.status || "").toLowerCase() === "upcoming"
  ).length;

  const freeCourses = courses.filter(
    (course) => Number(course.price || 0) === 0
  ).length;

  const paidCourses = courses.filter(
    (course) => Number(course.price || 0) > 0
  ).length;

  const exportCourses = () => {
    const headers = [
      "Title",
      "Category",
      "Instructor",
      "Price",
      "Status",
    ];

    const rows = filteredCourses.map((course) => [
      course.title,
      course.category || course.level,
      course.teacher,
      course.price,
      course.status || "active",
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "courses.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const resetFilters = () => {
    setFilters({
      status: "all",
      price: "all",
      category: "all",
    });
  };

  if (coursesQuery.isLoading) {
    return (
      <div className="p-6 text-sm text-gray-500">
        Loading courses...
      </div>
    );
  }

  if (coursesQuery.isError) {
    return (
      <div className="p-6 text-sm text-red-500">
        Failed to load courses.
      </div>
    );
  }

  const stats = [
    { label: "Active Courses", value: activeCourses },
    { label: "Pending Courses", value: pendingCourses },
    { label: "Upcoming courses", value: upcomingCourses },
    { label: "Free courses", value: freeCourses },
    { label: "Paid courses", value: paidCourses },
  ];

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-white px-5 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <SlidersHorizontal size={21} className="text-gray-700" />
          <h1 className="text-xl font-bold text-gray-900">
            Manage Courses
          </h1>
        </div>

        <button
          onClick={() => setShowForm((prev) => !prev)}
          className="flex items-center gap-2 rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-800 transition hover:bg-gray-50"
        >
          {showForm ? <X size={18} /> : <Plus size={20} />}
          {showForm ? "Close Form" : "Add New Course"}
        </button>
      </div>

      {/* Add Course Form */}
      {showForm && (
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <h2 className="mb-5 text-lg font-bold text-gray-800">
            Create New Course
          </h2>

          <CourseForm
            onSubmit={(values, options) =>
              createCourse.mutate(values, {
                ...options,
                onSuccess: (...args) => {
                  options?.onSuccess?.(...args);
                  setShowForm(false);
                },
              })
            }
          />
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl bg-white px-5 py-5 shadow-sm"
          >
            <p className="text-2xl font-bold text-gray-700">
              {stat.value}
            </p>

            <p className="mt-2 text-sm font-semibold text-gray-900">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      {/* Course Table Container */}
      <div className="rounded-xl bg-white p-5 shadow-sm">
        {/* Toolbar */}
        <div className="mb-7 flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={exportCourses}
              className="flex items-center gap-2 rounded-lg bg-slate-50 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-slate-100"
            >
              Export
              <FileDown size={17} />
            </button>

            <div className="relative">
              <button
                onClick={() => setShowFilters((prev) => !prev)}
                className="flex items-center gap-2 rounded-lg bg-slate-50 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-slate-100"
              >
                <SlidersHorizontal size={17} />
                Filter
                <span className="rounded-full bg-blue-100 px-2 text-xs text-blue-700">
                  {
                    Object.values(filters).filter(
                      (value) => value !== "all"
                    ).length
                  }
                </span>
              </button>

              {showFilters && (
                <div className="absolute left-0 top-14 z-20 w-72 space-y-4 rounded-xl border bg-white p-4 shadow-xl">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-800">
                      Filter Courses
                    </h3>

                    <button
                      onClick={() => setShowFilters(false)}
                      className="text-gray-400 hover:text-gray-700"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-gray-500">
                      Status
                    </label>
                    <select
                      value={filters.status}
                      onChange={(e) =>
                        setFilters({
                          ...filters,
                          status: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-blue-500"
                    >
                      <option value="all">All Status</option>
                      <option value="active">Active</option>
                      <option value="pending">Pending</option>
                      <option value="upcoming">Upcoming</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-gray-500">
                      Course Type
                    </label>
                    <select
                      value={filters.price}
                      onChange={(e) =>
                        setFilters({
                          ...filters,
                          price: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-blue-500"
                    >
                      <option value="all">All Courses</option>
                      <option value="free">Free</option>
                      <option value="paid">Paid</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-gray-500">
                      Category
                    </label>
                    <select
                      value={filters.category}
                      onChange={(e) =>
                        setFilters({
                          ...filters,
                          category: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-blue-500"
                    >
                      <option value="all">All Categories</option>
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    onClick={resetFilters}
                    className="w-full rounded-lg bg-slate-100 py-2 text-sm font-semibold text-gray-700 hover:bg-slate-200"
                  >
                    Reset Filters
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Search */}
          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex w-full gap-3 xl:max-w-2xl"
          >
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Title"
                className="w-full rounded-lg border border-gray-300 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <button
              type="submit"
              className="rounded-lg bg-blue-500 px-8 py-3 text-sm font-semibold text-white transition hover:bg-blue-600"
            >
              Search
            </button>
          </form>
        </div>

        {/* Result Count */}
        <p className="mb-4 text-sm text-gray-500">
          Showing {filteredCourses.length} of {courses.length} data
        </p>

        {/* Table */}
        <CourseTable
          courses={filteredCourses}
          onUpdateImage={updateCourseImage.mutate}
          onDelete={deleteCourse.mutate}
          isUpdating={updateCourseImage.isPending}
          isDeleting={deleteCourse.isPending}
        />
      </div>
    </div>
  );
}