import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import { api } from "../../api/client";
import { useNotifications } from "./useNotifications";

export default function NotificationsPage() {
  const queryClient = useQueryClient();
  const { data, isPending, isError } = useNotifications();
  const change = useMutation({
    mutationFn: ({ method, id = "" }) => api({ method, url: `/notifications/${id}` }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  return (
    <main className="mx-auto max-w-2xl p-6">
      <Link to="/projects" className="text-indigo-600">← Projects</Link>
      <div className="my-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Notifications</h1>
        <button onClick={() => change.mutate({ method: "patch" })} className="text-indigo-600">
          Mark all as read
        </button>
      </div>
      {isPending && <p>Loading...</p>}
      {isError && <p className="text-red-600">Couldn't load notifications.</p>}
      {change.isError && <p className="text-red-600">That didn't work. Try again.</p>}
      {data?.length === 0 && <p>No notifications.</p>}
      <ul className="divide-y divide-slate-200">
        {data?.map((n) => (
          <li key={n._id} className={`py-3 ${n.isRead ? "text-slate-500" : "font-medium"}`}>
            <p>{n.message}</p>
            <div className="mt-1 flex gap-3 text-sm">
              {n.projectId && <Link to={`/projects/${n.projectId._id}`} className="text-indigo-600">Open project</Link>}
              {!n.isRead && <button onClick={() => change.mutate({ method: "patch", id: n._id })}>Mark read</button>}
              <button className="text-red-600" onClick={() => change.mutate({ method: "delete", id: n._id })}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}