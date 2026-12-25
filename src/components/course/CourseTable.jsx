import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  MoreVertical,
  ImagePlus,
  Layers,
  Pencil,
  Trash2,
} from "lucide-react";

function CourseRow({
  course,
  index,
  onEdit,
  onUpdateImage,
  onDelete,
  isUpdating,
  isDeleting,
}) {
  const [showOptions, setShowOptions] = useState(false);
  const fileRef = useRef(null);

  const courseId = course.id || course._id;
  const status = (course.status || "active").toLowerCase();
  const price = Number(course.price || 0);

  const lessons =
    course.lessons?.length ?? course.lessonCount ?? null;

  const sections =
    course.sections?.length ??
    course.sectionCount ??
    course._count?.modules ??
    null;

  const enrollments =
    course.enrollments?.length ??
    course.enrollmentCount ??
    course.enrolledStudents ??
    null;

  const categoryLabel =
    (typeof course.category === "string"
      ? course.category
      : course.category?.name) ||
    course.level ||
    "—";

  const instructorName =
    course.teacher || course.instructor?.name || "Assigned per batch";

  const originalPrice = course.originalPrice ?? course.old;

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      onUpdateImage({
        id: courseId,
        image: reader.result,
      });
    };

    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleDelete = () => {
    setShowOptions(false);

    if (window.confirm(`Delete "${course.title}"?`)) {
      onDelete(courseId);
    }
  };

  return (
    <tr className="border-b border-gray-200 transition hover:bg-slate-50">
      <td className="px-3 py-4 font-semibold text-gray-800">
        {index + 1}
      </td>

      {/* Course title */}
      <td className="min-w-[320px] px-3 py-4">
        <p className="font-bold text-gray-900">
          {course.title}
        </p>

        <p className="mt-1 text-sm text-gray-500">
          Instructor: {instructorName}
        </p>

        <p className="text-sm text-gray-500">
          Email: {course.teacherEmail || course.email || "—"}
        </p>
      </td>

      {/* Category */}
      <td className="px-3 py-4 text-sm text-gray-600">
        {categoryLabel}
      </td>

      {/* Lessons & Sections */}
      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-600">
        <p>Lesson: {lessons ?? "—"}</p>
        <p className="mt-1">Section: {sections ?? "—"}</p>
        <Link
          to={`/admin/courses/batches?courseId=${courseId}`}
          className="mt-1 inline-block text-xs font-semibold text-indigo-600 hover:underline"
        >
          Batches: {course._count?.batches ?? 0}
        </Link>
      </td>

      {/* Enrolled students */}
      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-600">
        Enrollments: {enrollments ?? 0}
      </td>

      {/* Status */}
      <td className="px-3 py-4">
        <span
          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
            status === "active"
              ? "bg-emerald-100 text-emerald-600"
              : status === "pending"
                ? "bg-amber-100 text-amber-600"
                : status === "upcoming"
                  ? "bg-blue-100 text-blue-600"
                  : "bg-gray-100 text-gray-600"
          }`}
        >
          {status}
        </span>
      </td>

      {/* Price */}
      <td className="whitespace-nowrap px-3 py-4 text-sm font-medium text-gray-800">
        {price === 0 ? (
          "Free"
        ) : (
          <span>{price} $</span>
        )}

        {originalPrice &&
          Number(originalPrice) > price && (
            <span className="ml-2 text-gray-400 line-through">
              {originalPrice} $
            </span>
          )}
      </td>

      {/* Options */}
      <td className="relative px-3 py-4">
        <button
          type="button"
          onClick={() => setShowOptions((prev) => !prev)}
          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
          aria-label="Course options"
        >
          <MoreVertical size={19} />
        </button>

        {showOptions && (
          <>
            <button
              className="fixed inset-0 z-10 cursor-default"
              onClick={() => setShowOptions(false)}
              aria-label="Close options"
            />

            <div className="absolute right-8 top-10 z-20 w-48 rounded-lg border bg-white p-1 shadow-xl">
              <Link
                to={`/admin/courses/batches?courseId=${courseId}`}
                onClick={() => setShowOptions(false)}
                className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
              >
                <Layers size={16} />
                Manage Batches
              </Link>

              <button
                type="button"
                onClick={() => {
                  setShowOptions(false);
                  onEdit?.(course);
                }}
                disabled={isUpdating}
                className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                <Pencil size={16} />
                Edit Course
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowOptions(false);
                  fileRef.current?.click();
                }}
                disabled={isUpdating}
                className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                <ImagePlus size={16} />
                Update Image
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                <Trash2 size={16} />
                Delete Course
              </button>
            </div>
          </>
        )}

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={handleImageChange}
        />
      </td>
    </tr>
  );
}

export default function CourseTable({
  courses = [],
  onEdit,
  onUpdateImage,
  onDelete,
  isUpdating = false,
  isDeleting = false,
}) {
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[1050px] border-collapse text-left">
        <thead>
          <tr className="border-b border-gray-200 text-sm font-bold text-gray-900">
            <th className="px-3 py-3">#</th>
            <th className="px-3 py-3">Title</th>
            <th className="px-3 py-3">Category</th>
            <th className="px-3 py-3">Lesson & Section</th>
            <th className="px-3 py-3">Enrolled Student</th>
            <th className="px-3 py-3">Status</th>
            <th className="px-3 py-3">Price</th>
            <th className="px-3 py-3">Options</th>
          </tr>
        </thead>

        <tbody>
          {courses.length > 0 ? (
            courses.map((course, index) => (
              <CourseRow
                key={course.id || course._id || index}
                course={course}
                index={index}
                onEdit={onEdit}
                onUpdateImage={onUpdateImage}
                onDelete={onDelete}
                isUpdating={isUpdating}
                isDeleting={isDeleting}
              />
            ))
          ) : (
            <tr>
              <td
                colSpan="8"
                className="px-4 py-12 text-center text-sm text-gray-500"
              >
                No courses found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}