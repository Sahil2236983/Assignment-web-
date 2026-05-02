# Team Task Manager

A full-stack MERN application for managing team projects and tasks with role-based access control.

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router v6, Axios, react-hot-toast
- **Backend**: Node.js, Express.js, Mongoose ODM
- **Database**: MongoDB
- **Auth**: JWT + bcrypt

---

## Features

- JWT-based authentication (signup / login)
- Role-based access control (Admin / Member)
- Project management with team membership
- Task management with status, priority, due dates
- Kanban-style task view per project
- Dashboard with stats and overdue alerts
- Search, filter, and pagination on tasks
- Toast notifications and loading states
- Fully responsive UI

---

## Local Setup

### Prerequisites
- Node.js >= 18
- MongoDB Atlas account (or local MongoDB)

### 1. Clone the repository

```bash
git clone <repo-url>
cd team-task-manager
```

### 2. Backend setup

```bash
cd backend
cp .env.example .env
# Edit .env with your MONGO_URI and JWT_SECRET
npm install
npm run dev
```

### 3. Frontend setup

```bash
cd frontend
cp .env.example .env
# Edit .env: VITE_API_URL=http://localhost:5000/api
npm install
npm run dev
```

### 4. (Optional) Seed demo data

```bash
cd backend
npm run seed
```

Demo accounts after seeding:
| Role   | Email             | Password    |
|--------|-------------------|-------------|
| Admin  | admin@demo.com    | password123 |
| Member | bob@demo.com      | password123 |
| Member | carol@demo.com    | password123 |

---

## API Endpoints

### Auth — `/api/auth`

| Method | Endpoint        | Access       | Description             |
|--------|-----------------|--------------|-------------------------|
| POST   | `/signup`       | Public       | Register new user       |
| POST   | `/login`        | Public       | Login & get JWT         |
| GET    | `/me`           | Private      | Get current user        |
| GET    | `/users`        | Admin        | List all users          |

### Projects — `/api/projects`

| Method | Endpoint                      | Access  | Description               |
|--------|-------------------------------|---------|---------------------------|
| GET    | `/`                           | Private | Get accessible projects   |
| POST   | `/`                           | Admin   | Create project            |
| GET    | `/:id`                        | Private | Get project by ID         |
| PUT    | `/:id`                        | Admin   | Update project            |
| DELETE | `/:id`                        | Admin   | Delete project + tasks    |
| POST   | `/:id/members`                | Admin   | Add member                |
| DELETE | `/:id/members/:userId`        | Admin   | Remove member             |

### Tasks — `/api/tasks`

| Method | Endpoint             | Access         | Description                         |
|--------|----------------------|----------------|-------------------------------------|
| GET    | `/`                  | Private        | Get tasks (filter/search/paginate)  |
| POST   | `/`                  | Admin          | Create task                         |
| GET    | `/:id`               | Private        | Get task by ID                      |
| PUT    | `/:id`               | Private        | Update task (members: status only)  |
| DELETE | `/:id`               | Admin          | Delete task                         |
| PATCH  | `/:id/assign`        | Admin          | Assign task to user                 |

**Query params for GET /tasks:**
- `search` — title search
- `status` — `To Do` | `In Progress` | `Done`
- `priority` — `Low` | `Medium` | `High`
- `project` — project ID
- `assignedTo` — user ID
- `page` — page number (default: 1)
- `limit` — results per page (default: 10)

### Dashboard — `/api/dashboard`

| Method | Endpoint | Access  | Description              |
|--------|----------|---------|--------------------------|
| GET    | `/`      | Private | Get dashboard statistics |

---

## Deployment on Railway

### Backend

1. Create a new Railway project
2. Add a MongoDB plugin or connect MongoDB Atlas
3. Set environment variables:
   ```
   MONGO_URI=<your-mongodb-uri>
   JWT_SECRET=<strong-random-secret>
   JWT_EXPIRE=7d
   NODE_ENV=production
   CLIENT_URL=<your-frontend-url>
   PORT=5000
   ```
4. Set start command: `node backend/server.js`

### Frontend

1. Create a separate Railway service (or Vercel/Netlify)
2. Set build command: `cd frontend && npm install && npm run build`
3. Set environment variable:
   ```
   VITE_API_URL=https://<your-backend-url>/api
   ```
4. Serve the `frontend/dist` folder

---

## Project Structure

```
team-task-manager/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── projectController.js
│   │   ├── taskController.js
│   │   └── dashboardController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Project.js
│   │   └── Task.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── projects.js
│   │   ├── tasks.js
│   │   └── dashboard.js
│   ├── validators/
│   ├── seed/seed.js
│   └── server.js
└── frontend/
    └── src/
        ├── api/axios.js
        ├── context/AuthContext.jsx
        ├── components/
        │   ├── Layout, Sidebar, Navbar
        │   ├── TaskCard, StatusBadge, Modal
        └── pages/
            ├── Login, Signup
            ├── Dashboard
            ├── Projects, ProjectDetail
            └── Tasks, TaskForm
```
