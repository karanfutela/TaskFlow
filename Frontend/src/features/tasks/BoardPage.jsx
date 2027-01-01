import { Link, useParams } from "react-router";
import { useAuth } from "../auth/useAuth";
import { useBoard } from "./useBoard";
import { useState } from "react";
import TaskForm from "./TaskForm";
import Comments from "../comments/Comments";
import ProjectSettings from "../projects/ProjectSettings";

const STATUSES = ["ToDo", "In Progress", "Completed"];
const input = "rounded border border-slate-300 px-3 py-2";

export default function BoardPage() {
  const { projectId } = useParams();
  const { user } = useAuth();
  const { project, tasks, change } = useBoard(projectId);
  const [editingId, setEditingId] = useState(null);

  if (project.isPending || tasks.isPending) return <p className="p-8">Loading...</p>;
  const failed = project.error ?? tasks.error;
  if (failed) return <p className="p-8">{failed.response?.data?.message ?? "Couldn't load the project."}</p>;

  const members = project.data.members.filter((m) => m.user);
  const isLeader = members.some((m) => m.user._id === user.id && m.role === "leader");
  const nameOf = (id) => members.find((m) => m.user._id === id)?.user.username ?? "Former member";

  const editing = tasks.data.find((t) => t._id === editingId);

    function saveTask(body, reset) {
        change.mutate(
            { method: editing ? "patch" : "post", id: editing?._id, body },
            { onSuccess: () => { reset(); setEditingId(null); } }
        );
    }

  return (
    <main className="mx-auto max-w-5xl p-6">
      <Link to="/projects" className="text-indigo-600">← Projects</Link>
      <h1 className="my-4 text-2xl font-semibold">{project.data.name}</h1>
      <Link to="members" relative="path" className="mb-4 inline-block text-indigo-600">Members</Link>
      <Link to="activity" relative="path" className="mb-4 ml-4 inline-block text-indigo-600">Activity</Link>

        {isLeader && <ProjectSettings project={project.data} />}
      {isLeader && (
        <TaskForm key={editingId ?? "new"} task={editing} members={members}
            busy={change.isPending} onSave={saveTask} onCancel={() => setEditingId(null)} />
        )}

      {change.isError && (
        <p role="alert" className="mb-4 text-red-600">
          {change.error.response?.data?.message ?? "That didn't work. Try again."}
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {STATUSES.map((status) => (
          <section key={status} className="rounded-lg bg-slate-100 p-3 text-slate-900">
            <h2 className="mb-3 font-medium">{status === "ToDo" ? "To Do" : status}</h2>
            {tasks.data.filter((t) => t.status === status).map((t) => (
              <article key={t._id} className="mb-3 rounded border border-slate-200 bg-white p-3">
                <h3 className="font-medium">{t.title}</h3>
                {t.description && <p className="whitespace-pre-wrap break-words text-sm">{t.description}</p>}
                <p className="text-sm text-slate-600">
                  {nameOf(t.assignedTo)} · {t.priority}
                  {t.dueDate && ` · due ${t.dueDate.slice(0, 10)}`}
                </p>
                <div className="mt-2 flex justify-between gap-2">
                  <select
                    aria-label="Status"
                    value={t.status}
                    disabled={change.isPending || (!isLeader && t.assignedTo !== user.id)}
                    onChange={(e) => change.mutate({ method: "patch", id: t._id, body: { status: e.target.value } })}
                    className="rounded border px-2 py-1 text-sm"
                  >
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>

                  {isLeader && (
                        <button className="text-sm text-indigo-600"
                            onClick={() => { setEditingId(t._id); window.scrollTo(0, 0); }}>
                            Edit
                        </button>
                    )}

                  {isLeader && (
                    <button
                      disabled={change.isPending}
                      onClick={() => change.mutate({ method: "delete", id: t._id })}
                      className="text-sm text-red-600"
                    >
                      Delete
                    </button>
                  )}
                </div>
                <Comments projectId={projectId} taskId={t._id} isLeader={isLeader} />
              </article>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}