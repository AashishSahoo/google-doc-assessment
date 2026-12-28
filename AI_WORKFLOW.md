# AI workflow

## Tool used
Claude Code (Claude Sonnet 5.6), working in this repository.

## Where it materially sped up the work
- Scaffolding the API, the React app and the build setup
- Writing the integration tests before the server code
- Reading the editor and sync library source to confirm current APIs
- Debugging, documentation, and end-to-end checks against MongoDB Atlas and Cloudflare R2

## What I directed
MERN stack, Cloudflare R2 for uploads, a minimal UI with proper loading, error and empty states, test-driven development, handling of simultaneous editing, and account registration.

## What I rejected or changed
- **Flat folder structure.** The first version put a few large files in two folders. I rejected it as not modular enough, and it was reorganised by feature: API modules (routes, controllers, models) and React feature folders, each side with its own `package.json`.
- **Plain UI.** The first interface was too bare. I asked for color, icons and a responsive layout.
- **Folder names.** `client`/`server` became `app`/`api`.
- **Sign-in only.** I added a registration option.

## Changed during the build after checks
- The first access-removal design closed every connection on the document. A tighter test showed the removed user's browser was never told, and other users would not have reconnected. It now closes only the removed user's connection.
- Autosaving the whole document was rejected in favour of CRDT sync, because autosave loses work with two editors.

## How correctness, UX and reliability were verified
- 9 automated tests: registration, login, validation, sharing rules, two users editing at once, persistence, access removal and all three import types. The main server tests were written first and seen failing.
- A smoke test on the real MongoDB Atlas database and R2 bucket: upload, download, sharing, live sync and reload.
- Browser checks by the AI agent: two users editing with live cursors, access removal, and layout at desktop and phone widths.
