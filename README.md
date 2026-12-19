# DevTrace – MERN Issue Tracking Platform

## Project Overview

DevTrace is a MERN stack-based issue tracking platform designed to help software development teams manage projects, track issues, assign tasks, collaborate through comments, and monitor development activities.

## Features

- User registration and login using JWT authentication.
- Secure password hashing using bcrypt.
- Dashboard with project and issue statistics.
- Project creation and management.
- Issue creation, editing, deletion and assignment.
- Issue status and priority management.
- Developer assignment.
- Comments and collaboration.
- Activity tracking.
- Search by issue title and description.
- Status and priority filtering.
- User profile and logout.
- Protected application routes.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| Styling | CSS |
| Icons | Lucide React |
| API Testing | Postman |
| Development Tools | VS Code, Code0, Git |

## Project Architecture

```text
DevTrace/
├── client/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── services/
│       └── styles/
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── validators/
│   └── server.js
│
├── README.md
└── .gitignore
```

## Installation and Setup

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account
- Git

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd DevTrace
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Configure environment variables

Create a `.env` file inside the server directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173
```

Never upload your actual `.env` file or database credentials.

### 4. Start the backend

```bash
npm run dev
```

### 5. Install frontend dependencies

Open another terminal:

```bash
cd client
npm install
```

### 6. Start the frontend

```bash
npm run dev
```

Open:

http://localhost:5173

## Application Modules

### Authentication
User registration, login, JWT authentication and protected routes.

### Dashboard
Displays project and issue statistics.

### Projects
Create and manage development projects.

### Issues
Create, update, delete, assign and filter development issues.

### Comments
Add, view and delete comments associated with issues.

### Activity
View project-related activity history.

### Settings
View account information and log out.

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET | /api/users | Get users |
| GET | /api/users/profile | Get profile |
| GET | /api/projects | Get projects |
| POST | /api/projects | Create project |
| GET | /api/issues | Get issues |
| POST | /api/issues | Create issue |
| PUT | /api/issues/:id | Update issue |
| DELETE | /api/issues/:id | Delete issue |
| GET | /api/comments/issues/:issueId | Get comments |
| POST | /api/comments/issues/:issueId | Add comment |
| DELETE | /api/comments/:commentId | Delete comment |
| GET | /api/activities/project/:projectId | Get project activities |
| GET | /api/dashboard/stats | Get dashboard statistics |

## Testing

The application has been manually tested for:

- Registration and login.
- Project management.
- Issue management.
- Developer assignment.
- Search and filtering.
- Comment operations.
- Activity tracking.
- Dashboard statistics.
- Profile and logout.
- Protected routes.

## Screenshots

Add application screenshots to a `screenshots/` directory and include them here.

## AI-Assisted Development

Code0 was used during selected development activities. The specific tasks, assistance received, independent verification and outcomes will be documented in `docs/CODE0_USAGE.md`.

## Future Improvements

- Project-specific team management.
- Server-side pagination in the frontend.
- Real-time notifications.
- More detailed analytics.
- Automated testing.

## Author

Developed as part of the Frigga Cloud Software Developer Intern assessment.
