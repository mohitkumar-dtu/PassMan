# PassMan — Password Manager (MDB)

A small full-stack password manager built as a learning/portfolio project.
You can add, edit, delete, show/hide and copy website credentials
(site, username, password) from a simple React UI.

> **Security note — read this first:** PassMan has **no login/authentication
> and no encryption yet**. Passwords are stored as plain text (in MongoDB in
> backend mode, or in the browser's localStorage in demo mode). Anyone who
> can reach a publicly deployed backend could read every stored entry.
> **Do not store real passwords in this app** until authentication and
> encryption are added. It is meant for learning and demo data.

## Features

- Add, edit and delete credential entries (site / username / password)
- Passwords masked in the table, with per-row Show/Hide and Copy
- Toast feedback for save / update / delete / copy, plus loading and
  error states
- Two storage modes:
  - **Demo mode (default):** if `VITE_API_URL` is not set at build time,
    entries are saved only in the visitor's own browser localStorage.
    Nothing is sent to a server. This is the safe way to share a public
    demo link.
  - **Backend mode:** if `VITE_API_URL` is set, entries are stored through
    the Express + MongoDB API in `backend/`.
- Home, About and Contact pages (React Router)

## Tech stack

- **Frontend:** React 19, Vite, React Router, Tailwind CSS, react-toastify
- **Backend:** Node.js, Express 5, MongoDB (official `mongodb` driver),
  dotenv, cors

## Running locally

### Frontend only (demo mode)

```bash
npm install
npm run dev
```

Open the URL Vite prints (default http://localhost:5173). With no
`VITE_API_URL` set, the app runs in demo mode and shows a warning banner.

### Full stack (frontend + backend + MongoDB)

1. Make sure MongoDB is running locally (default
   `mongodb://localhost:27017`), or have a MongoDB Atlas connection string.
2. Start the backend:

   ```bash
   cd backend
   npm install
   cp .env.example .env   # then fill in your values
   npm start
   ```

   The backend listens on `PORT` (default 3000) and only starts after it
   has connected to MongoDB. Check it with `GET /health`.
3. Point the frontend at it and start Vite:

   ```bash
   # in the project root
   cp .env.example .env   # set VITE_API_URL=http://localhost:3000
   npm install
   npm run dev
   ```

`VITE_API_URL` is read at build/dev-server start, so restart Vite after
changing it.

## Environment variables

Frontend (`.env` in the project root, see `.env.example`):

| Variable       | Meaning                                                                 |
| -------------- | ----------------------------------------------------------------------- |
| `VITE_API_URL` | Backend base URL, e.g. `http://localhost:3000`. Unset/empty = demo mode. |

Backend (`backend/.env`, see `backend/.env.example` — never commit `.env`):

| Variable      | Default                     | Meaning                                            |
| ------------- | --------------------------- | -------------------------------------------------- |
| `MONGODB_URI` | `mongodb://localhost:27017` | MongoDB connection string                          |
| `MONGODB_DB`  | `PassMan`                   | Database name                                      |
| `PORT`        | `3000`                      | Port the API listens on                            |
| `CORS_ORIGIN` | `http://localhost:5173`     | Allowed frontend origin(s), comma-separated        |

## Backend API

| Method   | Route       | Description                                  |
| -------- | ----------- | -------------------------------------------- |
| `GET`    | `/health`   | Health check                                 |
| `GET`    | `/`         | List all entries                             |
| `POST`   | `/`         | Create one entry `{ site, username, password }` |
| `PUT`    | `/:id`      | Update one entry by its MongoDB `_id`        |
| `DELETE` | `/:id`      | Delete one entry by its MongoDB `_id`        |

Requests are validated (all three fields required, length limits) and
errors are returned as JSON, e.g. `{ "error": "..." }`.

## Build

```bash
npm run build    # production build into dist/
npm run preview  # preview the production build locally
npm run lint     # ESLint
```

## Known limitations / next steps

- No authentication or per-user accounts — the backend is a single shared
  list. Do not expose it publicly with real data.
- No encryption of stored passwords (plain text at rest).
- Demo-mode data lives in one browser's localStorage and is lost when
  site data is cleared; it does not sync between devices.
- Planned next: user accounts with hashed login passwords, encryption of
  stored entries, and search.
