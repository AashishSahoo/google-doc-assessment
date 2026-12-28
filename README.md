# Collab Docs

A small collaborative document editor (MongoDB, Express, React, Node) with live multi-user editing.

## Features
- Create, rename, edit and reopen documents: bold, italic, underline, H1/H2, bulleted and numbered lists, undo/redo
- Several people can edit one document at once, with live cursors
- Import `.txt`, `.md` or `.docx` (max 2 MB) as a new document; the original is kept in Cloudflare R2
- Share with another user and remove access; owned and shared documents are listed separately

## Accounts
You can register with any email and a password of 8 or more characters. Email addresses are not verified.

### Demo accounts
`alice@demo.test`, `bob@demo.test`, `carol@demo.test`, all with password `demo1234`. They are created on first start.
To try sharing, sign in as two users in two different browsers (or one private window).

## Run locally

You need Node 22 or newer. Run all commands from the project root.

### 1. Install (once)
```bash
npm install
```
This installs both the backend (`api/`) and the frontend (`app/`).

### 2. Configure (once)
```bash
cp api/.env.example api/.env
```
| Variable | Value |
|---|---|
| `MONGODB_URI` | A MongoDB Atlas or local connection string, including the database name |
| `JWT_SECRET` | Any long random string |
| `PORT` | Backend port, `4000` by default (the dev frontend expects 4000) |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` | Optional, see Cloudflare R2 below |

No MongoDB? Run `npm run db` in its own terminal and put the address it prints in `MONGODB_URI`.

### 3. Start the backend (terminal 1)
```bash
npm run dev:api
```
Wait for `Server on http://localhost:4000`.

### 4. Start the frontend (terminal 2)
```bash
npm run dev:app
```
Open http://localhost:5173.

### Or run both as one server (as deployed)
```bash
npm run build
npm start
```
Open http://localhost:4000. Rebuild after any frontend change.

## How the application works
1. **Sign in or register.** The server returns a token that the browser sends with each request.
2. **Document list.** Your own documents and documents shared with you are listed separately.
3. **Create or import.** Start blank, or upload a `.txt`, `.md` or `.docx` file (max 2 MB). The server converts it to editor content and keeps the original in R2.
4. **Edit and rename.** Use the toolbar for formatting. There is no save button.
5. **Live editing.** Opening a document connects a WebSocket. Only changes are sent, and Yjs merges them, so people editing at once never overwrite each other. You see who is there and their cursors.
6. **Saving.** The server writes to MongoDB about a second after typing pauses.
7. **Sharing.** The owner adds or removes people by email. A removed person is disconnected at once.

To try it with two users: sign in as alice in one window and bob in a private window, share a document with `bob@demo.test`, and type in both.

## Project layout
```
api/  src/config      environment loading and validation
      src/modules     auth, documents (incl. sharing), imports: routes, controllers, models
      src/collab      live editing server (Yjs over WebSocket)
      src/storage     Cloudflare R2
      src/middleware  authentication and error handling
      test/           API and sync tests
app/  src/features    auth, documents, editor
      src/components  shared UI
      src/hooks, lib  routing, API client, session
```
An npm workspace: one `npm install` at the root sets up both.

## Tests
`npm test` runs API, live-sync, access and import tests against a temporary MongoDB (the first run downloads it, several hundred MB). R2 is replaced by a fake.

## Cloudflare R2
In the Cloudflare dashboard: R2 → create a bucket → Manage API tokens → create a token with Object Read & Write on that bucket. Put the account ID, key ID, secret and bucket name in `api/.env`. Keep the bucket private; downloads use links that expire after 5 minutes. Without these values imports still work, but no original is kept.

## Deploy (Render + MongoDB Atlas)
1. Create a free MongoDB Atlas cluster and database user, and allow Render to connect (Network Access).
2. Push this folder to GitHub.
3. In Render: New → Blueprint → pick the repository (`render.yaml` is included).
4. Fill in `MONGODB_URI` and the four `R2_*` values.

One service serves the app, the API and the WebSocket. Run a single instance (see ARCHITECTURE.md). The free plan sleeps when idle, so the first request can take about a minute.
