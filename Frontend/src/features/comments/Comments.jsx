import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api/client";
import { useAuth } from "../auth/useAuth";

export default function Comments({ projectId, taskId, isLeader }) {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const url = `/projects/${projectId}/tasks/${taskId}/comments`;

  const { data: comments, isPending, isError } = useQuery({
    queryKey: ["comments", taskId],
    queryFn: async () => (await api.get(url)).data.comments,
    enabled: open, // load only when opened
  });
  const change = useMutation({
    mutationFn: ({ method, id = "", body }) =>
      api({ method, url: `${url}/${id}`, data: body }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["comments", taskId] }),
  });

  function addComment(e) {
    e.preventDefault();
    const form = e.target;
    change.mutate(
      { method: "post", body: Object.fromEntries(new FormData(form)) },
      { onSuccess: () => form.reset() }
    );
  }

  function edit(c) {
    const description = window.prompt("Edit comment", c.description);
    if (description?.trim()) {
      change.mutate({ method: "patch", id: c._id, body: { description } });
    }
  }

  return (
    <div className="mt-2 text-sm">
      <button onClick={() => setOpen(!open)} className="text-indigo-600">
        {open ? "Hide comments" : "Comments"}
      </button>

      {open && (
        <div className="mt-2 space-y-2">
          {isPending && <p>Loading...</p>}
          {isError && <p className="text-red-600">Couldn't load comments.</p>}
          {comments?.length === 0 && <p className="text-slate-500">No comments yet.</p>}

          {comments?.map((c) => (
            <div key={c._id} className="rounded bg-slate-50 p-2">
              <p className="font-medium">{c.userId?.username ?? "Deleted user"}</p>
              <p className="whitespace-pre-wrap break-words">{c.description}</p>
              {(isLeader || c.userId?._id === user.id) && (
                <div className="mt-1 flex gap-3 text-xs">
                  <button disabled={change.isPending} onClick={() => edit(c)}>Edit</button>
                  <button disabled={change.isPending} className="text-red-600"
                    onClick={() => change.mutate({ method: "delete", id: c._id })}>
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}

          <form onSubmit={addComment} className="flex gap-2">
            <input name="description" required pattern=".*\S.*" maxLength={1000}
              placeholder="Write a comment" className="min-w-0 flex-1 rounded border border-slate-300 px-2 py-1" />
            <button disabled={change.isPending} className="rounded bg-indigo-600 px-3 text-white disabled:opacity-50">
              Send
            </button>
          </form>
          {change.isError && (
            <p role="alert" className="text-red-600">
              {change.error.response?.data?.message ?? "That didn't work. Try again."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}