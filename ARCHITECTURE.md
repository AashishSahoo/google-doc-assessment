# Architecture

```
React + Tiptap (app/) ──HTTPS /api──▶ Express (api/) ──▶ MongoDB
        └──────────WebSocket /collab──▶ Hocuspocus ──────┘
                                       Express ──▶ Cloudflare R2 (original uploads)
```

## What happens when many people edit the same document
Saving the whole document on a timer would let the last writer overwrite everyone else. Instead the document is a **Yjs CRDT**:

- Each browser sends only its changes over a WebSocket. The server relays them to everyone on that document.
- Changes merge in any order to the same result, so there are no locks and no "someone else changed this" conflicts.
- Offline edits are kept in the open tab and merge on reconnect. Closing the tab first loses them (the browser warns).
- The server saves the merged state to MongoDB about 1 second after typing pauses (at most every 5 seconds) and on shutdown. A crash can lose those last seconds.
- "Saved" in the UI means the server has received the change.
- Undo only undoes your own changes.

## Code structure
Both sides are grouped by feature. On the API, each module owns its routes, controllers and model; `app.js` only wires them together, and `server.js` starts the database, HTTP and sync server. A new file type is one entry in `modules/imports/parsers.js`; another storage provider only needs `put` and `url`.

## Access control
- Every REST call and every WebSocket join checks that the user owns the document or it is shared with them.
- Only the owner can share or remove. Removal closes that user's live connection at once.
- Strangers get "not found", not "forbidden".
- Shared users can edit and rename. There is no view-only role.

## Decisions
| Choice | Why |
|---|---|
| Tiptap + Yjs + Hocuspocus | Proven editor and merge engine; writing our own is far out of scope |
| One Node service | One deploy, one URL, no CORS |
| Document state stored in MongoDB | Simple; R2 holds only original files |
| Import converts on the server | Content is parsed against the editor's schema, so scripts and unknown markup are dropped |
| Email and password + JWT, with seeded demo users | Reviewers can try sharing at once; no email verification or password reset |

## Limits, and how to go further
- **One server instance.** Live documents are held in memory. To scale out, add `@hocuspocus/extension-redis`.
- MongoDB caps a document at 16 MB.
- No rate limiting on sign-in or registration, and the token is kept in `localStorage`. Both need work before real use.
- Images and tables are dropped on import.

## Next 2 to 4 hours
View-only role, delete document, export to Markdown, version history, login rate limiting.
