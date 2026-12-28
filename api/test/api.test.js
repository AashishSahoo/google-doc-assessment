import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { HocuspocusProvider } from '@hocuspocus/provider';
import * as Y from 'yjs';
import JSZip from 'jszip';
import { startServer } from '../src/server.js';

const stored = new Map();
const storage = {
  put: async (key, body) => void stored.set(key, body),
  url: async (key) => `https://r2.test/${key}`,
};

let mongo, app, base, alice, bob, carol;

before(async () => {
  mongo = await MongoMemoryServer.create();
  app = await startServer({ mongoUri: mongo.getUri(), jwtSecret: 'test-secret', storage, port: 0 });
  base = `http://127.0.0.1:${app.port}`;
  [alice, bob, carol] = await Promise.all(['alice', 'bob', 'carol'].map(login));
});

after(async () => {
  await app?.close();
  await mongo?.stop();
});

async function api(path, { token, method = 'GET', body, form } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: {
      ...(token && { authorization: `Bearer ${token}` }),
      ...(body && { 'content-type': 'application/json' }),
    },
    body: form ?? (body && JSON.stringify(body)),
  });
  return { status: res.status, body: await res.json().catch(() => null) };
}

async function login(name) {
  const res = await api('/api/login', {
    method: 'POST',
    body: { email: `${name}@demo.test`, password: 'demo1234' },
  });
  return res.body.token;
}

const create = async (token, title) =>
  (await api('/api/docs', { token, method: 'POST', body: { title } })).body;

const share = (token, id, email) =>
  api(`/api/docs/${id}/share`, { token, method: 'POST', body: { email } });

const upload = (token, name, content) => {
  const form = new FormData();
  form.append('file', new Blob([content]), name);
  return api('/api/import', { token, method: 'POST', form });
};

async function until(check, ms = 5000) {
  const end = Date.now() + ms;
  while (!check()) {
    if (Date.now() > end) throw new Error('timed out');
    await new Promise((r) => setTimeout(r, 20));
  }
}

async function connect(id, token) {
  const doc = new Y.Doc();
  let synced = false;
  let denied = false;
  const provider = new HocuspocusProvider({
    url: `ws://127.0.0.1:${app.port}/collab`,
    name: id,
    token,
    document: doc,
    onSynced: () => (synced = true),
    onAuthenticationFailed: () => (denied = true),
  });
  await until(() => synced || denied);
  return { doc, provider, denied };
}

const text = (doc) => doc.getXmlFragment('default').toString();

test('login rejects a wrong password and protected routes need a token', async () => {
  const bad = await api('/api/login', { method: 'POST', body: { email: 'alice@demo.test', password: 'x' } });
  assert.equal(bad.status, 401);
  assert.equal((await api('/api/docs')).status, 401);
});

test('create, rename, and validate a document', async () => {
  const doc = await create(alice, 'Plan');
  const renamed = await api(`/api/docs/${doc.id}`, { token: alice, method: 'PATCH', body: { title: 'Plan v2' } });
  assert.equal(renamed.body.title, 'Plan v2');
  const empty = await api(`/api/docs/${doc.id}`, { token: alice, method: 'PATCH', body: { title: '  ' } });
  assert.equal(empty.status, 400);
  assert.equal((await api('/api/docs/not-an-id', { token: alice })).status, 404);
});

test('sharing: only the owner shares, and lists separate owned from shared', async () => {
  const doc = await create(alice, 'Shared one');
  assert.equal((await api(`/api/docs/${doc.id}`, { token: bob })).status, 404);
  assert.equal((await share(alice, doc.id, 'nobody@demo.test')).status, 404);
  assert.equal((await share(alice, doc.id, 'alice@demo.test')).status, 400);
  assert.equal((await share(alice, doc.id, 'bob@demo.test')).status, 200);
  assert.equal((await share(bob, doc.id, 'carol@demo.test')).status, 403);

  const list = (await api('/api/docs', { token: bob })).body;
  assert.ok(list.shared.some((d) => d.id === doc.id && d.owner === 'alice@demo.test'));
  assert.ok(!list.owned.some((d) => d.id === doc.id));
});

test('two users editing at once converge, and edits persist', async () => {
  const doc = await create(alice, 'Live');
  await share(alice, doc.id, 'bob@demo.test');
  const a = await connect(doc.id, alice);
  const b = await connect(doc.id, bob);

  const write = (peer, word) => {
    const p = new Y.XmlElement('paragraph');
    p.insert(0, [new Y.XmlText(word)]);
    peer.doc.getXmlFragment('default').push([p]);
  };
  write(a, 'from-alice');
  write(b, 'from-bob');

  await until(() => text(a.doc) === text(b.doc) && /from-alice/.test(text(a.doc)) && /from-bob/.test(text(a.doc)));
  a.provider.destroy();
  b.provider.destroy();

  // Reopen after the server has unloaded the document: content must come from MongoDB.
  await until(() => app.collab.getDocumentsCount() === 0);
  const again = await connect(doc.id, alice);
  assert.match(text(again.doc), /from-alice/);
  assert.match(text(again.doc), /from-bob/);
  again.provider.destroy();
});

test('sync server refuses strangers, and revoking access cuts a live session', async () => {
  const doc = await create(alice, 'Private');
  const stranger = await connect(doc.id, carol);
  assert.ok(stranger.denied);
  stranger.provider.destroy();

  await share(alice, doc.id, 'bob@demo.test');
  const a = await connect(doc.id, alice);
  const b = await connect(doc.id, bob);
  let kicked = false;
  b.provider.on('close', ({ event }) => (kicked ||= event.reason === 'revoked'));
  const revoked = await api(`/api/docs/${doc.id}/share/bob@demo.test`, { token: alice, method: 'DELETE' });
  assert.equal(revoked.status, 200);
  await until(() => kicked);

  // The removed user's later edits are ignored; the owner keeps working.
  b.doc.getXmlFragment('default').push([new Y.XmlElement('intruder')]);
  a.doc.getXmlFragment('default').push([new Y.XmlElement('owner')]);
  await until(() => !a.provider.hasUnsyncedChanges);
  const c = await connect(doc.id, alice);
  assert.match(text(c.doc), /<owner>/);
  assert.doesNotMatch(text(c.doc), /intruder/);
  assert.ok((await connect(doc.id, bob)).denied);
  for (const peer of [a, b, c]) peer.provider.destroy();
});

test('import markdown keeps formatting and stores the original', async () => {
  const res = await upload(alice, 'notes.md', '# Title\n\n**bold**\n\n- one\n\n<script>alert(1)</script>');
  assert.equal(res.status, 201);
  assert.equal(res.body.title, 'notes');
  assert.equal(stored.size, 1);

  const a = await connect(res.body.id, alice);
  assert.match(text(a.doc), /<heading level="1">Title<\/heading>/);
  assert.match(text(a.doc), /<bold>bold<\/bold>/);
  assert.match(text(a.doc), /<bulletlist>/i);
  assert.doesNotMatch(text(a.doc), /script|alert/);
  a.provider.destroy();

  const link = await api(`/api/docs/${res.body.id}/original`, { token: alice });
  assert.match(link.body.url, /^https:\/\/r2\.test\//);
  assert.equal((await api(`/api/docs/${res.body.id}/original`, { token: carol })).status, 404);
});

test('import treats .txt as plain text and rejects bad files', async () => {
  const res = await upload(alice, 'raw.txt', '<b>not bold</b>\n# not a heading');
  const a = await connect(res.body.id, alice);
  assert.doesNotMatch(text(a.doc), /<bold>|<heading/);
  assert.match(text(a.doc), /not a heading/);
  a.provider.destroy();

  assert.equal((await upload(alice, 'x.exe', 'MZ')).status, 400);
  assert.equal((await upload(alice, 'empty.txt', '')).status, 400);
  assert.equal((await upload(alice, 'broken.docx', 'not a zip')).status, 400);
  assert.equal((await upload(alice, 'big.txt', 'a'.repeat(2 * 1024 * 1024 + 1))).status, 413);
});

test('import .docx keeps headings and bold', async () => {
  // Smallest valid Word file, built with the zip library mammoth already depends on.
  const zip = new JSZip();
  zip.file('word/document.xml', `<?xml version="1.0"?>
    <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>
      <w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Report</w:t></w:r></w:p>
      <w:p><w:r><w:rPr><w:b/></w:rPr><w:t>important</w:t></w:r></w:p>
    </w:body></w:document>`);
  zip.file('word/styles.xml', `<?xml version="1.0"?>
    <w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
      <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/></w:style></w:styles>`);
  const res = await upload(alice, 'report.docx', await zip.generateAsync({ type: 'uint8array' }));
  assert.equal(res.status, 201);
  const a = await connect(res.body.id, alice);
  assert.match(text(a.doc), /<heading level="1">Report<\/heading>/);
  assert.match(text(a.doc), /<bold>important<\/bold>/);
  a.provider.destroy();
});

test('register creates an account that can sign in, and rejects bad or duplicate input', async () => {
  const register = (email, password) => api('/api/register', { method: 'POST', body: { email, password } });
  const created = await register('  Dana@Example.test ', 'longenough');
  assert.equal(created.status, 201);
  assert.equal(created.body.email, 'dana@example.test');
  assert.equal((await api('/api/docs', { token: created.body.token })).status, 200);
  const again = await api('/api/login', { method: 'POST', body: { email: 'dana@example.test', password: 'longenough' } });
  assert.equal(again.status, 200);

  assert.equal((await register('dana@example.test', 'otherpassword')).status, 409);
  assert.equal((await register('not-an-email', 'longenough')).status, 400);
  assert.equal((await register('erin@example.test', 'short')).status, 400);
  assert.equal((await register('erin@example.test', 'x'.repeat(73))).status, 400);
  assert.equal((await register({ $gt: '' }, 'longenough')).status, 400);
});
