import Icon from '../../components/Icon.jsx';

export const tools = [
  ['B', 'Bold', 'bold', (c) => c.toggleBold()],
  ['I', 'Italic', 'italic', (c) => c.toggleItalic()],
  ['U', 'Underline', 'underline', (c) => c.toggleUnderline()],
  ['H1', 'Heading 1', 'heading', (c) => c.toggleHeading({ level: 1 }), { level: 1 }],
  ['H2', 'Heading 2', 'heading', (c) => c.toggleHeading({ level: 2 }), { level: 2 }],
  [<Icon name="bulletList" />, 'Bulleted list', 'bulletList', (c) => c.toggleBulletList()],
  [<Icon name="orderedList" />, 'Numbered list', 'orderedList', (c) => c.toggleOrderedList()],
  [<Icon name="undo" />, 'Undo', null, (c) => c.undo()],
  [<Icon name="redo" />, 'Redo', null, (c) => c.redo()],
];
