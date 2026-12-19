# DevTrace Testing Documentation

## 1. Testing Overview

DevTrace was manually tested to verify the functionality of its frontend, backend APIs, authentication and MongoDB integration.

## 2. Environment

- Operating System: Windows 11
- Frontend: React and Vite
- Backend: Node.js and Express.js
- Database: MongoDB Atlas
- API Testing: Postman
- Browser: Google Chrome

## 3. Authentication Testing

| Test | Expected Result | Status |
|---|---|---|
| User registration | Account created successfully | Passed |
| User login | JWT token returned | Passed |
| Profile retrieval | User details displayed | Passed |
| Logout | User redirected to login | Passed |
| Protected route access | Unauthenticated access redirected | Passed |

## 4. Project Testing

| Test | Expected Result | Status |
|---|---|---|
| Create project | Project saved in MongoDB | Passed |
| Retrieve projects | Projects displayed | Passed |
| Project visibility | Accessible projects displayed | Passed |

## 5. Issue Testing

| Test | Expected Result | Status |
|---|---|---|
| Create issue | Issue created successfully | Passed |
| Edit issue | Issue details updated | Passed |
| Delete issue | Issue deleted successfully | Passed |
| Assign developer | Developer assigned to issue | Passed |
| Search issues | Matching issues displayed | Passed |
| Filter by status | Matching statuses displayed | Passed |
| Filter by priority | Matching priorities displayed | Passed |
| Combined filters | Matching issues displayed | Passed |

## 6. Comment Testing

| Test | Expected Result | Status |
|---|---|---|
| Retrieve comments | Comments displayed | Passed |
| Add comment | Comment saved | Passed |
| Delete comment | Comment deleted | Passed |

## 7. Activity Testing

| Test | Expected Result | Status |
|---|---|---|
| Issue creation activity | Activity recorded | Passed |
| Issue update activity | Activity recorded | Passed |
| Comment activity | Activity recorded | Passed |
| Activity page | Project activities displayed | Passed |

## 8. Dashboard Testing

| Test | Expected Result | Status |
|---|---|---|
| Dashboard statistics | Project and issue totals displayed | Passed |
| MongoDB integration | Data retrieved from Atlas | Passed |


## 9. My Tasks Testing

| Test | Expected Result | Status |
|---|---|---|
| Retrieve assigned tasks | Tasks assigned to the logged-in user displayed | Passed |
| Update task status | Task status updated successfully | Passed |

## 10. Notification Testing

| Test | Expected Result | Status |
|---|---|---|
| Receive notification | Relevant notification created | Passed |
| View notifications | Notifications displayed | Passed |
| Mark notification as read | Notification marked as read | Passed |
| Mark all as read | All notifications marked as read | Passed |

## 11. Real-Time Chat Testing

| Test | Expected Result | Status |
|---|---|---|
| Connect to project chat | Socket connection established | Passed |
| Send message | Message delivered to chat participants | Passed |
| Receive message | New message displayed in real time | Passed |
| Message persistence | Messages stored in MongoDB | Passed |

## 12. Email Notification Testing

| Test | Expected Result | Status |
|---|---|---|
| Assign issue to developer | Assignment email sent successfully | Passed |

## 13. Responsive UI Testing

The application was inspected using Chrome Developer Tools at different viewport sizes, including desktop, tablet and mobile dimensions.

The mobile layout was reviewed for navigation accessibility, content visibility and horizontal overflow.

## 14. Known Limitations and Future Improvements

- Frontend filtering currently operates on the issues loaded by the page.
- Server-side pagination is not yet connected to the frontend.
- Project-specific team assignment restrictions need further verification.
- Automated test coverage can be expanded.
- Real-time notifications can be added in a future version.

## 15. Testing Summary

The main application workflows were manually tested, including authentication, project management, issue management, developer assignment, comments, activity tracking and logout.

The results recorded above reflect the manual checks performed during development.
