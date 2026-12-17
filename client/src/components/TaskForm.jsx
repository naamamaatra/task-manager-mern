import { useState } from 'react';

const empty = { title: '', description: '', priority: 'medium', status: 'todo', dueDate: '' };

export default function TaskForm({ initial, onSubmit, onCancel, submitLabel = 'Add task' }) {
  const [form, setForm] = useState(
    initial ? { ...empty, ...initial, dueDate: initial.dueDate ? initial.dueDate.slice(0, 10) : '' } : empty
  );
  const [busy, setBusy] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setBusy(true);
    try {
      await onSubmit({ ...form, dueDate: form.dueDate || null });
      if (!initial) setForm(empty);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="task-form" onSubmit={submit}>
      <input name="title" placeholder="Task title" value={form.title} onChange={onChange} maxLength={120} required />
      <textarea name="description" placeholder="Description (optional)" value={form.description} onChange={onChange} maxLength={1000} rows={2} />
      <div className="row">
        <select name="priority" value={form.priority} onChange={onChange}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <select name="status" value={form.status} onChange={onChange}>
          <option value="todo">To do</option>
          <option value="in-progress">In progress</option>
          <option value="done">Done</option>
        </select>
        <input name="dueDate" type="date" value={form.dueDate} onChange={onChange} />
      </div>
      <div className="row">
        <button disabled={busy}>{submitLabel}</button>
        {onCancel && <button type="button" className="ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
