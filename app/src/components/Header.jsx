import Icon from './Icon.jsx';

export default function Header({ email, onSignOut }) {
  return (
    <header>
      <a href="#/" className="brand">
        <span className="logo"><Icon name="logo" /></span>
        Collab Docs
      </a>
      <span className="account">
        <span className="avatar" aria-hidden="true">{email[0].toUpperCase()}</span>
        <span className="email">{email}</span>
        <button onClick={onSignOut} aria-label="Sign out" title="Sign out">
          <Icon name="logout" /> <span className="wide">Sign out</span>
        </button>
      </span>
    </header>
  );
}
