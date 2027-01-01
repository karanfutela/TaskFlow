import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { api } from "../../api/client";

const input = "rounded border border-slate-300 px-3 py-2";

export default function ProjectSettings({ project }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const url = `/projects/${project._id}`;

  const update = useMutation({
    mutationFn: (body) => api.patch(url, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["project", project._id] });
      queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
  });
  const remove = useMutation({
    mutationFn: () => api.delete(url),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ["projects"] });
      navigate("/projects", { replace: true });
    },
  });

  function save(e) {
    e.preventDefault();
    update.mutate(Object.fromEntries(new FormData(e.target)));
  }

  return (
    <details className="mb-4">
      <summary className="cursor-pointer text-indigo-600">Project settings</summary>
      <form onSubmit={save} className="my-3 flex flex-wrap gap-3">
        <input name="name" required pattern=".*\S.*" defaultValue={project.name} className={input} />
        <input name="description" maxLength={60} defaultValue={project.description}
          placeholder="Short description" className={`${input} flex-1`} />
        <button disabled={update.isPending} className="rounded bg-indigo-600 px-4 py-2 text-white">Save</button>
        <button type="button" disabled={remove.isPending} className="px-3 text-red-600"
          onClick={() => window.confirm(`Delete "${project.name}"? This can't be undone.`) && remove.mutate()}>
          Delete project
        </button>
      </form>
      {(update.isError || remove.isError) && (
        <p role="alert" className="text-red-600">That didn't work. Try again.</p>
      )}
    </details>
  );
}