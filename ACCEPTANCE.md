# PassMan — Acceptance / Regression Checklist

Rerun this list on every revision, not only the newest change.
Tick a box only after checking it in the running build.

## Build & code health

- [x] `npm ci` (frontend) completes without errors
- [x] `npm run build` succeeds on Linux (case-sensitive imports:
      `Manager.jsx`, `About.jsx`)
- [x] `npm run lint` passes with no errors
- [x] `node --check backend/server.js` passes
- [ ] No `.env` file is tracked by git (`.gitignore` covers `.env*`,
      only `.env.example` files are committed, with no secret values)
- [x] Favicon loads from `/favicon.ico` (no 404 in the browser console)

## Demo mode (no `VITE_API_URL` set)

- [ ] App opens to the PassMan home screen with the amber
      "Demo mode — do not enter real passwords" banner visible
- [ ] Empty state shows "No passwords saved yet" before any entry exists
- [ ] Adding an entry (site + username + password) shows it in the table
      and a "Password Saved!" toast
- [ ] Submitting with an empty field is rejected with a toast, nothing saved
- [ ] Entries survive a page reload (localStorage), and no network request
      is made to a backend
- [ ] Passwords are masked (`••••••••`) in the table; Show reveals,
      Hide masks again, Copy puts the password on the clipboard
- [ ] Edit fills the form, Update saves the change, Cancel edit discards it;
      the entry is not removed while editing
- [ ] Delete removes the entry from the table and from localStorage
      (still gone after reload), and triggers no other action
- [ ] About and Contact pages open from the navbar; Home returns to `/`

## Backend mode (`VITE_API_URL` set)

- [x] Backend refuses to start with a clear message if MongoDB is
      unreachable; starts and logs its port when MongoDB is up
- [x] `GET /health` returns `{ "status": "ok", ... }`
- [x] `POST /` with one valid entry returns 201 and the created document
- [x] `POST /` with a missing field or an array body returns 400 JSON error
- [x] `GET /` lists the created entry
- [x] `PUT /:id` updates the entry; unknown id returns 404,
      malformed id returns 400
- [x] `DELETE /:id` removes the entry; deleting again returns 404
- [ ] Frontend create / edit / delete all persist after a page reload
- [ ] With the backend stopped, the frontend shows a load error with a
      Retry button instead of a blank/broken table
- [x] Requests from an origin not in `CORS_ORIGIN` are rejected

## Before any public deployment

- [ ] Public link uses demo mode (no `VITE_API_URL`), OR authentication +
      encryption have been added before a real backend is exposed
- [ ] README security note still matches what the deployed build does
