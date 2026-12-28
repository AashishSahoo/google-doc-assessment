import Icon from '../../components/Icon.jsx';

export default function DocumentSection({ title, docs, empty }) {
  return (
    <section>
      <h2>{title}</h2>
      {docs.length === 0 && <p className="muted">{empty}</p>}
      <ul className="docs">
        {docs.map((d) => (
          <li key={d.id} className={d.isOwner ? 'owned' : 'shared'}>
            <span className="badge"><Icon name={d.isOwner ? 'file' : 'users'} /></span>
            <a href={`#/doc/${d.id}`}>{d.title}</a>
            <span className="muted">
              {d.isOwner ? (d.sharedWith.length ? `Shared with ${d.sharedWith.length}` : 'Private') : `Owner: ${d.owner}`}
              {' · '}
              {new Date(d.updatedAt).toLocaleString()}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
