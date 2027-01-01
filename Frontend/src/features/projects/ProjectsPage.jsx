import { useAuth } from "../auth/useAuth";
import { useCreateProject, useProjects } from "./useProjects";
import { Link } from "react-router";
import {useNotifications} from "../notifications/useNotifications"

const input = "rounded border border-slate-300 px-3 py-2";

export default function ProjectsPage() {
  const { user, logout } = useAuth();
  const { data: projects, isPending, isError } = useProjects();
  const create = useCreateProject();
  const unread = useNotifications().data?.filter((n) => !n.isRead).length ?? 0;

  function handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    create.mutate(Object.fromEntries(new FormData(form)), {
      onSuccess: () => form.reset(),
    });
  }

  return (
    <main className="mx-auto max-w-3xl p-6">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{user.username}'s projects</h1>
        <Link to="/notifications" className="ml-auto mr-4 text-indigo-600">
            Notifications{unread > 0 && ` (${unread})`}
        </Link>
        <button onClick={logout} className="rounded border px-4 py-2">Log out</button>
      </header>

      <form onSubmit={handleSubmit} className="mb-6 flex flex-wrap gap-3">
        <input name="name" placeholder="Project name" required pattern=".*\S.*" className={input} />
        <input name="description" placeholder="Short description" maxLength={60} className={`${input} flex-1`} />
        <button disabled={create.isPending} className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50">
          Create project
        </button>
      </form>
      {create.isError && (
        <p role="alert" className="mb-4 text-red-600">
          {create.error.response?.data?.message ?? "Couldn't create the project."}
        </p>
      )}

      {isPending && <p>Loading projects...</p>}
      {isError && <p className="text-red-600">Couldn't load projects. Refresh to try again.</p>}
      {projects?.length === 0 && <p>No projects yet. Create your first one above.</p>}

      <ul className="grid gap-3 sm:grid-cols-2">
        {projects?.map((p) => (
          <li key={p._id} className="rounded-lg border border-slate-200 p-4">
            <h2 className="font-medium">
                <Link to={`/projects/${p._id}`} className="hover:underline">{p.name}</Link>
            </h2>
            <p className="text-sm text-slate-600">{p.description}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}