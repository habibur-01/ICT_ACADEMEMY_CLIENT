
import { useQuery } from "@tanstack/react-query";
import { adminService } from "../../server/admin/adminService";

export function useAdminStats() {
  return useQuery({
    queryKey: ["admin", "stats"],
    queryFn: adminService.getStats,
  });
}
