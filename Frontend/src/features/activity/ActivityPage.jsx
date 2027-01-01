import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router";
import { api } from "../../api/client";

export default function ActivityPage() {
  const { projectId } = useParams();
  const { data, isPending, error } = useQuery({
    queryKey: ["activities", projectId],
    queryFn: async () => (await api.get(`/projects/${projectId}/activities`)).data.activities ?? [],
  });

  return (
    <main className="mx-auto max-w-2xl p-6">
      <Link to={`/projects/${projectId}`} className="text-indigo-600">← Board</Link>
      <h1 className="my-4 text-2xl font-semibold">Activity</h1>
      {isPending && <p>Loading...</p>}
      {error && <p className="text-red-600">{error.response?.data?.message ?? "Couldn't load activity."}</p>}
      {data?.length === 0 && <p>No activity yet.</p>}
      <ul className="divide-y divide-slate-200">
        {data?.map((a) => (
          <li key={a._id} className="py-3">
            <p><b>{a.performedBy?.username ?? "Deleted user"}</b>: {a.details}</p>
            <p className="text-sm text-slate-500">{new Date(a.createdAt).toLocaleString()}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}