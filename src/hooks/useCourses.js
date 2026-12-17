
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../context/AuthContext";
import { getCourses, getInstructors, getMyCourses } from "../server/courses/courses";



export function useCourses() {
  return useQuery({
    queryKey: ["courses"],
    queryFn: getCourses,
    placeholderData: [],
  });
}

export function useMyCourses() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["my", user?.id],
    queryFn: getMyCourses,
    enabled: !!user && user.role === "student",
    placeholderData: { courses: [], results: [] },
  });
}

export function useInstructors() {
  return useQuery({
    queryKey: ["instructors"],
    queryFn: getInstructors,
    placeholderData: [],
  });
}
