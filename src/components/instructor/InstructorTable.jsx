
import { pick } from "../../utils/image";

export default function InstructorTable({
  instructors,
  onUpdatePhoto,
  onDelete,
  isUpdating,
  isDeleting,
}) {
  const handleDelete = (id) => {
    if (confirm("Delete this instructor?")) {
      onDelete(id);
    }
  };

  return (
    <div className="c">
      <h3>All Instructors</h3>

      <table>
        <thead>
          <tr>
            <th>Photo</th>
            <th>Name</th>
            <th>Role</th>
            <th>Update Photo</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {instructors.length === 0 ? (
            <tr>
              <td colSpan="5">No instructors found.</td>
            </tr>
          ) : (
            instructors.map((instructor) => (
              <tr key={instructor.id}>
                <td>
                  {instructor.photo ? (
                    <img
                      className="tmb"
                      src={instructor.photo}
                      alt={instructor.name}
                    />
                  ) : (
                    "—"
                  )}
                </td>

                <td>{instructor.name}</td>
                <td>{instructor.role}</td>

                <td>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={isUpdating}
                    style={{ width: 170 }}
                    onChange={pick((image) =>
                      onUpdatePhoto({
                        id: instructor.id,
                        image,
                      })
                    )}
                  />
                </td>

                <td>
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => handleDelete(instructor.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
