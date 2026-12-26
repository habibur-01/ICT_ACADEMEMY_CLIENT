import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  SlidersHorizontal,
  FileDown,
  Search,
  X,
  GraduationCap,
} from "lucide-react";
import { useAdminCourses } from "../../hooks/admin/useAdminCourses";
import CourseForm from "../../components/course/CourseForm";
import CourseTable from "../../components/course/CourseTable";
import { FormInput, SelectField } from "../../components/ui";



export default function AdminCoursesPage() {
  const {
    coursesQuery,
    categoriesQuery,
    createCourse,
    updateCourse,
    updateCourseImage,
    deleteCourse,
  } = useAdminCourses();

  const courses = coursesQuery.data || [];
  const categoryList = categoriesQuery.data || [];

  const [editingCourse, setEditingCourse] = useState(null);
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    status: "all",
    price: "all",
    category: "all",
  });

  const getCourseCategory = (course) =>
    (typeof course.category === "string"
      ? course.category
      : course.category?.name) ||
    course.level ||
    "";

  const categories = useMemo(() => {
    return [
      ...new Set(courses.map(getCourseCategory).filter(Boolean)),
    ];
  }, [courses]);

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const title = course.title?.toLowerCase() || "";
      const status = (course.status || "active").toLowerCase();
      const price = Number(course.price || 0);
      const category = getCourseCategory(course);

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
      getCourseCategory(course),
      course.teacher || course.instructor?.name || "",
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

        <Link
          to="/admin/courses/new"
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white! shadow-sm shadow-indigo-200 transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          Add New Course
        </Link>
      </div>

      {/* Edit Course Modal */}
      {editingCourse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={() => setEditingCourse(null)}
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-indigo-50/80 via-white to-white px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-200">
                  <GraduationCap size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    Edit Course
                  </h2>
                  <p className="text-xs text-slate-500">
                    Update course details, pricing, and delivery settings.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingCourse(null)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={19} />
              </button>
            </div>

            <div className="overflow-y-auto">
              <CourseForm
                inModal
                initialData={editingCourse}
                categories={categoryList}
                isPending={updateCourse.isPending}
                onCancel={() => setEditingCourse(null)}
                onSubmit={(values, options) => {
                  const courseId = editingCourse.id || editingCourse._id;
                  updateCourse.mutate(
                    { id: courseId, data: values },
                    {
                      ...options,
                      onSuccess: (...args) => {
                        options?.onSuccess?.(...args);
                        setEditingCourse(null);
                      },
                    }
                  );
                }}
              />
            </div>
          </div>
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

                  <SelectField
                    label="Status"
                    labelClassName="text-xs text-gray-500"
                    value={filters.status}
                    onChange={(val) =>
                      setFilters({
                        ...filters,
                        status: val,
                      })
                    }
                    options={[
                      { value: "all", label: "All Status" },
                      { value: "active", label: "Active" },
                      { value: "pending", label: "Pending" },
                      { value: "upcoming", label: "Upcoming" },
                    ]}
                  />

                  <SelectField
                    label="Course Type"
                    labelClassName="text-xs text-gray-500"
                    value={filters.price}
                    onChange={(val) =>
                      setFilters({
                        ...filters,
                        price: val,
                      })
                    }
                    options={[
                      { value: "all", label: "All Courses" },
                      { value: "free", label: "Free" },
                      { value: "paid", label: "Paid" },
                    ]}
                  />

                  <SelectField
                    label="Category"
                    labelClassName="text-xs text-gray-500"
                    searchable
                    searchPlaceholder="Search category..."
                    value={filters.category}
                    onChange={(val) =>
                      setFilters({
                        ...filters,
                        category: val,
                      })
                    }
                    options={[
                      { value: "all", label: "All Categories" },
                      ...categories.map((category) => ({
                        value: category,
                        label: category,
                      })),
                    ]}
                  />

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
            <FormInput
              type="search"
              icon={Search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Title"
              containerClassName="flex-1"
              className="rounded-lg bg-white"
            />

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
          onEdit={(course) => {
            setEditingCourse(course);
          }}
          onUpdateImage={updateCourseImage.mutate}
          onDelete={deleteCourse.mutate}
          isUpdating={updateCourse.isPending || updateCourseImage.isPending}
          isDeleting={deleteCourse.isPending}
        />
      </div>
    </div>
  );
}