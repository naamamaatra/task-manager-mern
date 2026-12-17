# Task Manager (MERN)

A full-stack task manager built with **MongoDB, Express.js, React.js and Node.js**. Users register, log in with JWT authentication, and manage their own tasks with priorities, statuses, due dates, search and filters.

## Features

- Register / login with hashed passwords (bcrypt) and JWT sessions (7-day expiry)
- Create, view, edit, complete and delete tasks
- Task fields: title, description, status (`todo` / `in-progress` / `done`), priority (`low` / `medium` / `high`), due date
- Search by title and filter by status and priority
- Overdue highlighting
- Each user can only see and change their own tasks
- Server-side validation (express-validator) and a central error handler with clear messages
- Automated API tests (Jest + Supertest + in-memory MongoDB)

## Tech stack

| Layer    | Tools |
|----------|-------|
| Frontend | React 18, Vite, React Router, Axios |
| Backend  | Node.js, Express 4, express-validator, JSON Web Tokens, bcryptjs |
| Database | MongoDB with Mongoose |
| Testing  | Jest, Supertest, mongodb-memory-server |

## Project structure

```
taskmanager-mern/
├── client/            # React app (Vite)
│   └── src/
│       ├── components/  TaskForm, TaskItem
│       ├── context/     AuthContext
│       ├── pages/       Login, Register, Dashboard
│       └── api.js       Axios instance + error helper
└── server/            # Express API
    ├── config/        db connection
    ├── middleware/    auth (JWT), validation + error handling
    ├── models/        User, Task
    ├── routes/        auth, tasks
    └── tests/         API tests
```

## Setup

**Prerequisites:** Node.js 18+, and either a local MongoDB or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster.

```bash
# 1. Clone
git clone https://github.com/<your-username>/taskmanager-mern.git
cd taskmanager-mern

# 2. Backend
cd server
npm install
cp .env.example .env      # then edit .env (set MONGO_URI and a long random JWT_SECRET)
npm run dev               # API on http://localhost:5000

# 3. Frontend (new terminal)
cd client
npm install
npm run dev               # App on http://localhost:5173
```

The Vite dev server proxies `/api` to `http://localhost:5000`, so no extra frontend config is needed locally. For a deployed API, set `VITE_API_URL` in `client/.env`.

### Environment variables (`server/.env`)

| Variable | Description |
|----------|-------------|
| `PORT` | API port (default 5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign tokens |
| `CLIENT_ORIGIN` | Allowed CORS origin (default `http://localhost:5173`) |

## API reference

All task routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account, returns token + user |
| POST | `/api/auth/login` | Log in, returns token + user |
| GET | `/api/auth/me` | Current user |
| GET | `/api/tasks?status=&priority=&search=` | List own tasks |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |

Errors return JSON: `{ "message": "...", "errors": [{ "field": "...", "message": "..." }] }` with appropriate status codes (400 validation, 401 auth, 404 not found, 409 duplicate email).

## Testing

```bash
cd server
npm test
```

The suite covers registration validation, duplicate emails, login, protected routes, task CRUD, filters, malformed ids, and isolation between users. (The first run downloads a MongoDB binary for the in-memory test database.)

## Screenshots / demo

> Add your own after running the app locally, e.g. `docs/login.png`, `docs/dashboard.png`.

![Login](docs/login.png)
![Dashboard](docs/dashboard.png)

Demo video / live link: _add here_

## AI development experience with Code0

I used Code0 to investigate the registration, login, and task-creation flow. Its follow-up still reported that the project had no MERN source files, so its trace was not used as implementation guidance.

### Activity 1: Checking Code0's project context

- **What I asked Code0:** Trace registration, login, and task creation using the actual project files; after an initial Flask-based response, I asked it to re-check the MERN project.
- **How it helped:** The follow-up exposed a workspace/context mismatch: Code0 reported an empty project instead of tracing the application.
- **Cross-check:** The submitted repository contains the React client under `client/src/` and Express routes under `server/routes/`; this contradicts Code0's claim that the project has no source.
- **Outcome:** I did not apply Code0's proposed plan. The Code0 workspace needs to be pointed at the submitted project before repeating the workflow analysis.

Screenshots of the interaction, in order (local terminal paths redacted):

![Code0 searching for the project](docs/code0/code0-initial-repository-search-redacted.png)
![Code0's initial, incorrect Flask-based explanation](docs/code0/code0-initial-flask-response.png)
![Prompt asking Code0 to re-check the MERN project](docs/code0/code0-correction-prompt-redacted.png)
![Code0 follow-up still reporting an empty workspace](docs/code0/code0-workspace-recheck.png)

> This documents one genuine Code0 investigation, including its incorrect result. The assignment asks for 3–5 activities, so additional genuine Code0 work still needs to be documented.

### Reflection
- The result was not reliable because Code0 did not inspect the submitted source tree.
- The next step is to open the exact project folder in Code0 before asking it to analyze source code.

## License

MIT
