import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api/client";

export function useBoard(projectId) {
  const queryClient = useQueryClient();
  const base = `/projects/${projectId}`;

  const project = useQuery({
    queryKey: ["project", projectId],
    queryFn: async () => (await api.get(base)).data.project,
  });
  const tasks = useQuery({
    queryKey: ["tasks", projectId],
    queryFn: async () => (await api.get(`${base}/tasks`)).data.tasks,
  });

  const change = useMutation({
    mutationFn: ({ method, id = "", body }) =>
      api({ method, url: `${base}/tasks/${id}`, data: body }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks", projectId] }),
  });

  return { project, tasks, change };
}