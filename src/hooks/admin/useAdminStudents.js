import { useQuery } from "@tanstack/react-query";
import { studentService } from "../../server/student/studentService";

export function useAdminStudents() {
  return useQuery({
    queryKey: ["admin", "students"],
    queryFn: studentService.getAll,
    placeholderData: [],
  });
}