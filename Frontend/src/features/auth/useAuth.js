import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api/client";

async function fetchMe() {
  try {
    const { data } = await api.get("/auth/me");
    return data.user;
  } catch (err) {
    if (err.response?.status === 401) return null; // not logged in
    throw err;
  }
}

export function useAuth() {
  const queryClient = useQueryClient();
  const { data: user, isPending, isError } = useQuery({
    queryKey: ["me"],
    queryFn: fetchMe,
    staleTime: Infinity,
    retry: false,
  });

  async function authenticate(path, values) {
    const { data } = await api.post(`/auth/${path}`, values);
    queryClient.setQueryData(["me"], data.user);
  }

  async function logout() {
    await api.post("/auth/logout");
    queryClient.setQueryData(["me"], null);
    // drop the previous user's cached data
    queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== "me" });
  }

  return { user, isPending, isError, authenticate, logout };
}