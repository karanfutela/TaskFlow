import { useQuery } from "@tanstack/react-query";
import { api } from "../../api/client";

export function useNotifications() {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: async () => (await api.get("/notifications")).data.notifications,
    refetchInterval: 30000, // check every 30 seconds
  });
}