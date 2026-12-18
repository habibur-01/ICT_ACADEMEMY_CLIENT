import { useAdminStudents } from "../../hooks/admin/useAdminStudents";


export default function AdminStudentsPage() {
  const {
    data: students = [],
    isLoading,
    isError,
    error,
  } = useAdminStudents();

  if (isLoading) {
    return <p className="p-6 text-gray-500">Loading students...</p>;
  }

  if (isError) {
    return (
      <p className="p-6 text-red-500">
        {error?.message || "Failed to load students."}
      </p>
    );
  }

  return (
    <section className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Students</h1>
        <p className="text-sm text-gray-500">
          Manage and view all registered students.
        </p>
      </div>

      <div className="mb-5 rounded-xl border bg-white p-5">
        <p className="text-sm text-gray-500">Total Students</p>
        <h2 className="mt-1 text-3xl font-bold">{students.length}</h2>
      </div>

      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="px-5 py-4">#</th>
              <th className="px-5 py-4">Student</th>
              <th className="px-5 py-4">Email</th>
              <th className="px-5 py-4">Enrolled Courses</th>
            </tr>
          </thead>

          <tbody className="divide-y">
            {students?.length > 0 ? (
              students?.map((student, index) => (
                <tr key={student.id || student._id || index}>
                  <td className="px-5 py-4">{index + 1}</td>

                  <td className="px-5 py-4 font-medium text-gray-800">
                    {student.name || "Unknown"}
                  </td>

                  <td className="px-5 py-4 text-gray-600">
                    {student.email || "—"}
                  </td>

                  <td className="px-5 py-4">
                    {Array.isArray(student.courses)
                      ? student.courses.length
                      : student.courses ?? 0}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="4"
                  className="px-5 py-10 text-center text-gray-500"
                >
                  No students found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}