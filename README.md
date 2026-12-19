# DevTrace – MERN Issue Tracking Platform

## Project Overview

DevTrace is a MERN stack-based issue tracking and project management platform designed to help software development teams organize projects, assign tasks, track issues, and collaborate efficiently.

The platform provides JWT-based authentication, project and issue management, activity tracking, notifications, and real-time team communication.

**Live Application:** https://dev-trace-wzwt.vercel.app

**Backend API:** https://devtrace-backend-a57m.onrender.com

**GitHub Repository:** https://github.com/LeelaSurisetty12/DevTrace

## Features

### Authentication and User Management
- User registration and login using JWT authentication.
- Secure password hashing using bcryptjs.
- Protected application routes.
- User profiles and role-based access.

### Project Management
- Create and manage development projects.
- Manage project members.
- View project-related issues and activities.

### Issue Management
- Create, update, assign, and delete issues.
- Manage issue status and priority.
- Search issues by title and description.
- Filter issues by status and priority.
- View assigned tasks through My Tasks.

### Collaboration
- Add and manage issue comments.
- Track project activities.
- Receive notifications for relevant updates.
- Real-time project group chat using Socket.IO.
- Persistent chat messages stored in MongoDB.
- Email notifications for task assignments.

### Dashboard
- View project and issue statistics.
- Monitor development progress.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| Real-time Communication | Socket.IO |
| Email Service | Nodemailer |
| HTTP Client | Axios |
| Routing | React Router |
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
├── docs/
│   ├── API_DOCUMENTATION.md
│   ├── TESTING.md
│   ├── CODE0_USAGE.md
│   └── SCREENSHOTS/
│
├── README.md
└── .gitignore
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Git

### 1. Clone the repository

```bash
git clone https://github.com/LeelaSurisetty12/DevTrace.git
cd DevTrace
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Configure backend environment variables

Create a `.env` file inside the `server` directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173
```

### 4. Start the backend

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

### 5. Install frontend dependencies

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### 6. Start the frontend

```bash
npm run dev
```

Open the application:

`http://localhost:5173`

**Note:** Never commit `.env` files, database credentials, or JWT secrets to GitHub.

## Application Modules

| Module | Description |
|---|---|
| Authentication | Registration, login, JWT authentication |
| Dashboard | Project and issue statistics |
| Projects | Project creation and management |
| Issues | Issue creation, assignment, updates and filtering |
| My Tasks | View assigned tasks |
| Comments | Issue-related discussions |
| Activity | Project activity history |
| Notifications | View and manage notifications |
| Chat | Real-time project group communication |
| Settings | Account information and logout |

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| GET | `/api/users` | Get users |
| GET | `/api/users/profile` | Get profile |
| GET | `/api/projects` | Get projects |
| POST | `/api/projects` | Create project |
| GET | `/api/issues` | Get issues |
| POST | `/api/issues` | Create issue |
| PUT | `/api/issues/:id` | Update issue |
| DELETE | `/api/issues/:id` | Delete issue |
| GET | `/api/comments/issues/:issueId` | Get comments |
| POST | `/api/comments/issues/:issueId` | Add comment |
| DELETE | `/api/comments/:commentId` | Delete comment |
| GET | `/api/activities/project/:projectId` | Get project activities |
| GET | `/api/dashboard/stats` | Get dashboard statistics |

For additional endpoint details, request formats, and responses, refer to [`docs/API_DOCUMENTATION.md`](docs/API_DOCUMENTATION.md).

## Testing

The application has been manually tested for the following workflows:

- User registration and login.
- Project creation and management.
- Issue creation, updates, and deletion.
- Developer assignment.
- Issue search and filtering.
- Comment operations.
- Activity tracking.
- Dashboard statistics.
- Notifications.
- Real-time group chat.
- Profile and logout.
- Protected routes.

Detailed testing information is available in [`docs/TESTING.md`](docs/TESTING.md).

## Screenshots

The following screenshots demonstrate the main features of DevTrace:

- Login and registration
- Dashboard and project statistics
- Project management
- Issue management
- Notifications
- Real-time project group chat

Screenshots are available in the [`docs/SCREENSHOTS/`](docs/SCREENSHOTS/) directory.

## AI-Assisted Development

Code0 was installed as part of the development environment for this assessment.

Specific Code0-assisted development activities, the assistance received, independent verification, and final outcomes are documented in [`docs/CODE0_USAGE.md`](docs/CODE0_USAGE.md).

## Deployment

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |

**Frontend:** https://dev-trace-wzwt.vercel.app

**Backend:** https://devtrace-backend-a57m.onrender.com

## Future Improvements

- Automated unit and integration testing.
- More detailed analytics and reporting.
- Enhanced project-level access management.
- Automatic cleanup of related records when projects are deleted.
- Improved deployment monitoring and reliability.

## Author

Developed as part of the Frigga Cloud Software Developer Intern technical assessment.