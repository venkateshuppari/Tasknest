import { useEffect, useState } from 'react';
import { api } from './api.js';

const COLUMNS = { todo: 'To do', doing: 'In progress', done: 'Done' };

export default function Board({ onLogout }) {
  const [team, setTeam] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);

  const handle = (err) => (err.status === 401 ? onLogout() : setError(err.message));
  async function load() {
    const [t, list] = await Promise.all([api('/team'), api('/tasks')]);
    setTeam(t); setTasks(list);
  }
  useEffect(() => { load().catch(handle); }, []);

  async function run(path, options) {
    setError('');
    try { await api(path, options); await load(); return true; }
    catch (err) { handle(err); return false; }
  }

  async function add(e) {
    e.preventDefault();
    const form = e.target;
    if (await run('/tasks', { method: 'POST', body: Object.fromEntries(new FormData(form)) })) form.reset();
  }

  async function saveEdit(e) {
    e.preventDefault();
    const body = { title: editing.title };
    if (await run('/tasks/' + editing.id, { method: 'PATCH', body })) setEditing(null);
  }

  if (!team) return <p className="auth">{error || 'Loading…'}</p>;
  return (
    <main>
      <header>
        <div><h1>{team.name}</h1><p>Invite code: <b>{team.code}</b></p></div>
        <button className="link" onClick={onLogout}>Log out</button>
      </header>
      <form className="new" onSubmit={add}>
        <input name="title" placeholder="What needs doing?" maxLength="120" required />
        <select name="assignee" aria-label="Assignee">
          <option value="">Unassigned</option>
          {team.members.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
        </select>
        <select name="priority" aria-label="Priority" defaultValue="medium">
          <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
        </select>
        <input name="dueDate" type="date" aria-label="Due date" />
        <button>Add task</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="columns">
        {Object.entries(COLUMNS).map(([status, label]) => {
          const items = tasks.filter((t) => t.status === status);
          return (
            <section key={status}>
              <h2>{label} ({items.length})</h2>
              {items.length === 0 && <p>No tasks here.</p>}
              {items.map((t) => (
                <article key={t._id} className={t.priority}>
                  {editing?.id === t._id ? (
                    <form onSubmit={saveEdit}>
                      <input aria-label="Title" value={editing.title} maxLength="120" required
                        onChange={(e) => setEditing({ id: t._id, title: e.target.value })} />
                      <button>Save</button>
                      <button type="button" className="link" onClick={() => setEditing(null)}>Cancel</button>
                    </form>
                  ) : (
                    <>
                      <h3>{t.title}</h3>
                      <button className="link" onClick={() => setEditing({ id: t._id, title: t.title })}>Edit</button>
                    </>
                  )}
                  <p>{t.assignee?.name || 'Unassigned'}, {t.priority} priority{t.dueDate && `, due ${t.dueDate.slice(0, 10)}`}</p>
                  <select aria-label="Status" value={t.status}
                    onChange={(e) => run('/tasks/' + t._id, { method: 'PATCH', body: { status: e.target.value } })}>
                    {Object.entries(COLUMNS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                  <button className="link" onClick={() => run('/tasks/' + t._id, { method: 'DELETE' })}>Delete</button>
                </article>
              ))}
            </section>
          );
        })}
      </div>
    </main>
  );
}