# TaskFlow

A full-stack project management app where users create projects, invite team members, assign tasks and track progress.

## Features

- **Authentication:** register, log in and log out, using a JWT stored in an HTTP-only cookie and hashed passwords
- **Projects:** create, view, rename and delete
- **Members:** add by email, remove and change roles (Leader or Member)
- **Task board:** To Do, In Progress and Completed columns, with assignee, priority, due date and description
- **Comments:** discuss each task; leaders can moderate
- **Activity log:** the 50 most recent actions in a project
- **Notifications:** alerts for new members, task assignments and comments, refreshed every 30 seconds

## Roles

| Action | Leader | Member |
|---|:---:|:---:|
| View projects, tasks and activity | ✅ | ✅ |
| Edit or delete a project | ✅ | ❌ |
| Manage members | ✅ | ❌ |
| Create, edit, assign or delete tasks | ✅ | ❌ |
| Update task status | Any task | Own tasks |
| Edit or delete comments | Any comment | Own comments |

The project owner cannot be removed or demoted, and a project always keeps at least one leader.

## Tech stack

**Frontend:** React, Vite, React Router, TanStack Query, Axios, Tailwind CSS

**Backend:** Node.js, Express, MongoDB, Mongoose, JSON Web Tokens, bcrypt, express-validator

## Getting started

### Prerequisites

- Node.js 22.22 or newer
- A MongoDB database (local or MongoDB Atlas)

### 1. Clone the repository

```bash
git clone https://github.com/karanfutela/TaskFlow.git
cd TaskFlow
```

### 2. Set up the backend

```bash
cd Backend
npm install
```

Create a `Backend/.env` file:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_secret
```

Start the server on `http://localhost:3000`:

```bash
node server.js
```

### 3. Set up the frontend

In a second terminal, from the project root:

```bash
cd Frontend
npm install
npm run dev
```

Open `http://localhost:5173`. In development, Vite forwards `/api` requests to the backend.

## Project structure

```
TaskFlow/
├── Backend/
│   ├── server.js
│   └── src/
│       ├── controllers/
│       ├── db/
│       ├── middlewares/
│       ├── models/
│       ├── routes/
│       └── utils/
└── Frontend/
    └── src/
        ├── api/
        ├── features/
        └── routes/
```

## API overview

All routes except register and login are intended for logged-in users.

| Resource | Endpoints |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| Projects | `GET, POST /api/projects`, `GET, PATCH, DELETE /api/projects/:projectId` |
| Members | `POST /api/projects/:projectId/members`, `PATCH, DELETE .../members/:userId` |
| Tasks | `GET, POST /api/projects/:projectId/tasks`, `GET, PATCH, DELETE .../tasks/:taskId` |
| Comments | `GET, POST .../tasks/:taskId/comments`, `PATCH, DELETE .../comments/:commentId` |
| Activity | `GET /api/projects/:projectId/activities` |
| Notifications | `GET, PATCH /api/notifications`, `PATCH, DELETE /api/notifications/:notifId` |

## Author

**Karan Futela**, B.Tech in Computer Science and Engineering, IIIT Agartala