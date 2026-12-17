import { useState } from 'react';
import TaskForm from './TaskForm.jsx';

const STATUS_LABEL = { todo: 'To do', 'in-progress': 'In progress', done: 'Done' };

export default function TaskItem({ task, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <li className="task editing">
        <TaskForm
          initial={task}
          submitLabel="Save"
          onCancel={() => setEditing(false)}
          onSubmit={async (data) => {
            await onUpdate(task._id, data);
            setEditing(false);
          }}
        />
      </li>
    );
  }

  const overdue = task.dueDate && task.status !== 'done' && new Date(task.dueDate) < new Date();

  return (
    <li className={`task ${task.status === 'done' ? 'done' : ''}`}>
      <div className="task-main">
        <input
          type="checkbox"
          aria-label="Mark done"
          checked={task.status === 'done'}
          onChange={(e) => onUpdate(task._id, { status: e.target.checked ? 'done' : 'todo' })}
        />
        <div>
          <strong>{task.title}</strong>
          {task.description && <p className="muted">{task.description}</p>}
          <div className="tags">
            <span className={`tag p-${task.priority}`}>{task.priority}</span>
            <span className="tag">{STATUS_LABEL[task.status]}</span>
            {task.dueDate && (
              <span className={`tag ${overdue ? 'overdue' : ''}`}>
                Due {new Date(task.dueDate).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="actions">
        <button className="ghost" onClick={() => setEditing(true)}>Edit</button>
        <button className="ghost danger" onClick={() => onDelete(task._id)}>Delete</button>
      </div>
    </li>
  );
}
