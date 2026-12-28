import { useState } from 'react';
import { api } from '../../lib/api.js';

export default function DocumentTitle({ meta, onSaved }) {
  const [title, setTitle] = useState(meta.title);
  const [error, setError] = useState('');

  async function save(event) {
    event.preventDefault();
    if (title.trim() === meta.title) return;
    setError('');
    try {
      onSaved(await api(`/docs/${meta.id}`, { method: 'PATCH', body: { title } }));
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <form onSubmit={save}>
      <input className="title" aria-label="Document title" value={title} maxLength={200}
        onChange={(e) => setTitle(e.target.value)} onBlur={save} />
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
