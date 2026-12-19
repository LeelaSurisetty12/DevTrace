# DevTrace API Documentation

## 1. Introduction

DevTrace provides REST APIs for authentication, user management, projects, issues, comments, activity tracking and dashboard statistics.

**Base URL:**

```text
http://localhost:5000/api
```

**Authentication:**

Protected endpoints require a JWT token in the Authorization header.

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

## 2. Authentication APIs

### Register User

- Method: POST
- Endpoint: `/auth/register`
- Authentication: Not required

Request body:

```json
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "password123"
}
```

### Login User

- Method: POST
- Endpoint: `/auth/login`
- Authentication: Not required

Request body:

```json
{
  "email": "test@example.com",
  "password": "password123"
}
```

Successful authentication returns a JWT token and user information.

## 3. User APIs

### Get All Users

- Method: GET
- Endpoint: `/users`
- Authentication: Required

Returns registered users with their names, email addresses and roles.

### Get User Profile

- Method: GET
- Endpoint: `/users/profile`
- Authentication: Required

Returns the authenticated user's profile.

## 4. Project APIs

All project endpoints require authentication.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/projects` | Create project |
| GET | `/projects` | Retrieve accessible projects |
| PUT | `/projects/:id` | Update project |
| DELETE | `/projects/:id` | Delete project |

Projects support names, descriptions, status, ownership, members and dates.

## 5. Issue APIs

All issue endpoints require authentication.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/issues` | Create issue |
| GET | `/issues` | Retrieve issues |
| PUT | `/issues/:id` | Update issue |
| DELETE | `/issues/:id` | Delete issue |

### Create Issue

Request body:

```json
{
  "title": "Implement Authentication",
  "description": "Develop login functionality.",
  "project": "PROJECT_ID",
  "priority": "high",
  "assignedTo": "USER_ID"
}
```

### Update Issue

Request body:

```json
{
  "title": "Implement Authentication",
  "description": "Update authentication functionality.",
  "priority": "critical",
  "status": "in_progress",
  "assignedTo": "USER_ID"
}
```

### Search and Filtering

The GET `/issues` endpoint supports:

| Query parameter | Purpose |
|---|---|
| `search` | Search issue text |
| `status` | Filter by status |
| `priority` | Filter by priority |
| `projectId` | Filter by project |
| `page` | Select page |
| `limit` | Set page size |

Example:

```text
GET /issues?status=open&priority=high&page=1&limit=10
```

## 6. Comment APIs

All comment endpoints require authentication.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/comments/issues/:issueId` | Add comment |
| GET | `/comments/issues/:issueId` | Retrieve issue comments |
| DELETE | `/comments/:commentId` | Delete comment |

### Add Comment

Request body:

```json
{
  "text": "I have started working on this issue."
}
```

Comment deletion is restricted by the application's authorization rules.

## 7. Activity APIs

### Get Project Activities

- Method: GET
- Endpoint: `/activities/project/:projectId`
- Authentication: Required

Returns activity records associated with a project.

Supported activity types include:

- `issue_created`
- `issue_updated`
- `issue_deleted`
- `comment_added`
- `comment_deleted`

## 8. Dashboard API

### Get Dashboard Statistics

- Method: GET
- Endpoint: `/dashboard/stats`
- Authentication: Required

Returns statistics including:

- Total projects.
- Total issues.
- Open issues.
- In-progress issues.
- Resolved issues.
- Closed issues.
- Critical issues.
- High-priority issues.

## 9. Error Handling

API responses use HTTP status codes to indicate success or failure.

| Status | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Invalid request |
| 401 | Authentication required or invalid |
| 403 | Access forbidden |
| 404 | Resource not found |
| 500 | Internal server error |

Error responses contain a success indicator and an explanatory message.

## 10. Security

- Passwords are hashed using bcryptjs.
- JWT is used for authentication.
- Protected endpoints use authentication middleware.
- User passwords are excluded from user-list responses.
- Project and comment operations enforce access checks.

## 11. Notes

This document describes the implemented API structure. Request validation, response fields and access restrictions should be checked against the final source code before release.
