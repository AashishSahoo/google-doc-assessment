import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Collaboration from '@tiptap/extension-collaboration';
import CollaborationCaret from '@tiptap/extension-collaboration-caret';
import Toolbar from './Toolbar.jsx';
import { usePresence } from './usePresence.js';

const colors = ['#b91c1c', '#1d4ed8', '#047857', '#7e22ce', '#b45309'];

export default function EditorBody({ live, user }) {
  const people = usePresence(live.provider);
  const editor = useEditor({
    extensions: [
      // Collaboration ships its own per-user undo.
      StarterKit.configure({ undoRedo: false }),
      Collaboration.configure({ document: live.ydoc }),
      CollaborationCaret.configure({
        provider: live.provider,
        user: { name: user.email.split('@')[0], color: colors[user.email.charCodeAt(0) % colors.length] },
      }),
    ],
  });

  return (
    <>
      <p className="muted">Here now: {people.join(', ') || 'just you'}</p>
      <Toolbar editor={editor} />
      <EditorContent editor={editor} className="page" />
    </>
  );
}
