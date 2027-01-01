import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router";
import { api } from "../../api/client";
import { useAuth } from "../auth/useAuth";

export default function MembersPage() {
  const { projectId } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const base = `/projects/${projectId}`;

  const { data: project, isPending, error } = useQuery({
    queryKey: ["project", projectId],
    queryFn: async () => (await api.get(base)).data.project,
  });
  const change = useMutation({
    mutationFn: ({ method, id = "", body }) =>
      api({ method, url: `${base}/members/${id}`, data: body }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["project", projectId] }),
  });

  if (isPending) return <p className="p-8">Loading...</p>;
  if (error) return <p className="p-8">{error.response?.data?.message ?? "Couldn't load members."}</p>;

  const members = project.members.filter((m) => m.user);
  const isLeader = members.some((m) => m.user._id === user.id && m.role === "leader");

  function addMember(e) {
    e.preventDefault();
    const form = e.target;
    change.mutate(
      { method: "post", body: Object.fromEntries(new FormData(form)) },
      { onSuccess: () => form.reset() }
    );
  }

  return (
    <main className="mx-auto max-w-2xl p-6">
      <Link to={base} className="text-indigo-600">← Board</Link>
      <h1 className="my-4 text-2xl font-semibold">{project.name}: members</h1>

      {isLeader && (
        <form onSubmit={addMember} className="mb-4 flex gap-3">
          <input name="email" type="email" required placeholder="Teammate's email"
            className="flex-1 rounded border border-slate-300 px-3 py-2" />
          <button disabled={change.isPending} className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50">
            Add
          </button>
        </form>
      )}
      {change.isError && (
        <p role="alert" className="mb-4 text-red-600">
          {change.error.response?.data?.message ?? "That didn't work. Try again."}
        </p>
      )}

      <ul className="divide-y divide-slate-200">
        {members.map(({ user: m, role }) => (
          <li key={m._id} className="flex items-center justify-between gap-3 py-3">
            <div>
              <p className="font-medium">{m.username}</p>
              <p className="text-sm text-slate-600">{m.email} · {role}</p>
            </div>
            {isLeader && m._id !== project.owner && m._id !== user.id && (
              <div className="flex gap-3 text-sm">
                <button disabled={change.isPending}
                  onClick={() => change.mutate({ method: "patch", id: m._id, body: { role: role === "leader" ? "member" : "leader" } })}>
                  Make {role === "leader" ? "member" : "leader"}
                </button>
                <button disabled={change.isPending} className="text-red-600"
                  onClick={() => change.mutate({ method: "delete", id: m._id })}>
                  Remove
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}