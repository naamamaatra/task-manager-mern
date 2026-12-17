import { useCallback, useEffect, useState } from 'react';
import api, { errorMessage } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import TaskForm from '../components/TaskForm.jsx';
import TaskItem from '../components/TaskItem.jsx';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [filters, setFilters] = useState({ status: '', priority: '', search: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      const res = await api.get('/tasks', { params });
      setTasks(res.data.tasks);
      setError('');
    } catch (err) {
      if (err.response?.status === 401) logout();
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters, logout]);

  useEffect(() => {
    const t = setTimeout(load, 250); // debounce search typing
    return () => clearTimeout(t);
  }, [load]);

  const run = async (fn) => {
    try {
      await fn();
      await load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const addTask = (data) => run(() => api.post('/tasks', data));
  const updateTask = (id, data) => run(() => api.put(`/tasks/${id}`, data));
  const deleteTask = (id) => {
    if (window.confirm('Delete this task?')) run(() => api.delete(`/tasks/${id}`));
  };

  const setFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  return (
    <div className="container">
      <header>
        <h1>Hi, {user.name}</h1>
        <button className="ghost" onClick={logout}>Log out</button>
      </header>

      <section className="card">
        <h2>New task</h2>
        <TaskForm onSubmit={addTask} />
      </section>

      <section className="card">
        <div className="filters">
          <input name="search" placeholder="Search tasks…" value={filters.search} onChange={setFilter} />
          <select name="status" value={filters.status} onChange={setFilter}>
            <option value="">All statuses</option>
            <option value="todo">To do</option>
            <option value="in-progress">In progress</option>
            <option value="done">Done</option>
          </select>
          <select name="priority" value={filters.priority} onChange={setFilter}>
            <option value="">All priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        {error && <p className="error">{error}</p>}
        {loading ? (
          <p className="muted">Loading tasks…</p>
        ) : tasks.length === 0 ? (
          <p className="muted">No tasks found.</p>
        ) : (
          <ul className="task-list">
            {tasks.map((t) => (
              <TaskItem key={t._id} task={t} onUpdate={updateTask} onDelete={deleteTask} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
