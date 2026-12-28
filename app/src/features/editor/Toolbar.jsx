import { useEditorState } from '@tiptap/react';
import { tools } from './tools.jsx';

export default function Toolbar({ editor }) {
  const active = useEditorState({
    editor,
    selector: ({ editor }) => tools.map(([, , name, , attrs]) => Boolean(name && editor?.isActive(name, attrs))),
  });

  return (
    <div className="toolbar" role="toolbar" aria-label="Formatting">
      {tools.map(([label, title, , run], i) => (
        <button key={title} title={title} aria-label={title} aria-pressed={active?.[i]}
          onMouseDown={(e) => e.preventDefault()} onClick={() => run(editor.chain().focus()).run()}>
          {label}
        </button>
      ))}
    </div>
  );
}
