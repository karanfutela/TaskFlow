const input = "rounded border border-slate-300 px-3 py-2";

export default function TaskForm({ task, members, busy, onSave, onCancel }) {
  const assignee = members.find((m) => m.user._id === task?.assignedTo)?.user._id;

  function handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const body = Object.fromEntries(new FormData(form));
    if (!body.dueDate) delete body.dueDate; // the backend rejects an empty date
    onSave(body, () => form.reset());
  }

  return (
    <form onSubmit={handleSubmit} className="mb-6 flex flex-wrap gap-3">
      <input name="title" placeholder="Task title" required pattern=".*\S.*" maxLength={100}
        defaultValue={task?.title} className={input} />
      <select name="assignedTo" required className={input}
        defaultValue={task ? assignee ?? "" : members[0]?.user._id}>
        <option value="" disabled>Choose assignee</option>
        {members.map((m) => <option key={m.user._id} value={m.user._id}>{m.user.username}</option>)}
      </select>
      <select name="priority" defaultValue={task?.priority ?? "medium"} className={input}>
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </select>
      <input name="dueDate" type="date" defaultValue={task?.dueDate?.slice(0, 10)} className={input} />
      <textarea name="description" placeholder="Description" maxLength={500} rows={2}
        defaultValue={task?.description} className={`${input} w-full`} />
      <button disabled={busy} className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50">
        {task ? "Save changes" : "Add task"}
      </button>
      {task && <button type="button" onClick={onCancel} className="px-3">Cancel</button>}
    </form>
  );
}