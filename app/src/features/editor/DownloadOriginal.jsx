import { useState } from 'react';
import { api } from '../../lib/api.js';
import Icon from '../../components/Icon.jsx';

export default function DownloadOriginal({ meta }) {
  const [error, setError] = useState('');
  async function download() {
    setError('');
    try {
      location.assign((await api(`/docs/${meta.id}/original`)).url);
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <p>
      <button onClick={download}><Icon name="download" /> Download original ({meta.originalName})</button>
      {error && <span role="alert"> {error}</span>}
    </p>
  );
}
