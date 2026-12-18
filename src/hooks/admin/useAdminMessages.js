import { useQuery } from "@tanstack/react-query";
import { messageService } from "../../server/message/messageService";

export function useAdminMessages() {
  return useQuery({
    queryKey: ["admin", "messages"],
    queryFn: messageService.getAll,
    placeholderData: [],
  });
}