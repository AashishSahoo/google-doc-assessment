import { useState } from 'react';
import Header from './components/Header.jsx';
import LoginPage from './features/auth/LoginPage.jsx';
import DocumentListPage from './features/documents/DocumentListPage.jsx';
import EditorPage from './features/editor/EditorPage.jsx';
import { useHashRoute } from './hooks/useHashRoute.js';
import { session } from './lib/session.js';

export default function App() {
  const [user, setUser] = useState(session.get);
  const docId = useHashRoute();

  if (!user) return <LoginPage onLogin={(u) => (session.set(u), setUser(u))} />;

  const signOut = () => (session.clear(), (location.hash = ''), setUser(null));
  return (
    <>
      <Header email={user.email} onSignOut={signOut} />
      <main>{docId ? <EditorPage key={docId} id={docId} user={user} /> : <DocumentListPage />}</main>
    </>
  );
}
