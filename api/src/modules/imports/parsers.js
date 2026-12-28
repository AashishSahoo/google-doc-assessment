import path from 'node:path';
import mammoth from 'mammoth';
import { marked } from 'marked';
import StarterKit from '@tiptap/starter-kit';
import { generateJSON } from '@tiptap/html/server';
import { TiptapTransformer } from '@hocuspocus/transformer';
import * as Y from 'yjs';
import { HttpError } from '../../middleware/errors.js';

// Add a file type by adding one entry: buffer -> Tiptap JSON.
const parsers = {
  '.txt': (buffer) => ({
    type: 'doc',
    content: buffer
      .toString('utf8')
      .split(/\r?\n/)
      .map((line) => ({ type: 'paragraph', ...(line && { content: [{ type: 'text', text: line }] }) })),
  }),
  // Parsing against the editor schema drops scripts and any markup the editor cannot show.
  '.md': (buffer) => generateJSON(marked.parse(buffer.toString('utf8')), [StarterKit]),
  '.docx': async (buffer) => generateJSON((await mammoth.convertToHtml({ buffer })).value, [StarterKit]),
};

// Returns the Yjs state for an uploaded file, ready to store on a document.
export async function fileToState(filename, buffer) {
  const parse = parsers[path.extname(filename).toLowerCase()];
  if (!parse) throw new HttpError(400, 'Only .txt, .md and .docx files are supported');
  if (!buffer.length) throw new HttpError(400, 'The file is empty');
  try {
    const ydoc = TiptapTransformer.toYdoc(await parse(buffer), 'default', [StarterKit]);
    return Buffer.from(Y.encodeStateAsUpdate(ydoc));
  } catch {
    throw new HttpError(400, 'Could not read this file. Is it damaged?');
  }
}
