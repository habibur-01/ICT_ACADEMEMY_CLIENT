
import InstructorForm from "../../components/instructor/InstructorForm";
import InstructorTable from "../../components/instructor/InstructorTable";
import { useAdminInstructors } from "../../hooks/admin/useAdminInstructors";



export default function AdminTeamPage() {
  const {
    instructorsQuery,
    createInstructor,
    updatePhoto,
    deleteInstructor,
  } = useAdminInstructors();

  const {
    data: instructors = [],
    isLoading,
    isError,
  } = instructorsQuery;

  if (isLoading) return <p>Loading instructors...</p>;

  if (isError) return <p>Failed to load instructors.</p>;

  return (
    <>
      <h2>Team / Instructors</h2>

      <InstructorForm
        onSubmit={createInstructor.mutate}
        isPending={createInstructor.isPending}
      />

      <InstructorTable
        instructors={instructors}
        onUpdatePhoto={updatePhoto.mutate}
        onDelete={deleteInstructor.mutate}
        isUpdating={updatePhoto.isPending}
        isDeleting={deleteInstructor.isPending}
      />
    </>
  );
}
