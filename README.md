# TaskNest

A team task manager for small student or project teams that lose track of who is doing what in group chats.

**Author:** [Uppari Venkatesh](https://github.com/venkateshuppari)

## Features
- Register and log in (bcrypt password hashing, JWT sessions)
- Create a team, or join one with an invite code
- Add, assign, prioritise, move and delete tasks on a three-column board
- Edit task titles
- Server-side validation and consistent error messages
- Teams cannot see or change each other's tasks

## Technologies
MongoDB, Mongoose, Express 5, React 18, Vite, Node.js, `node:test`

## Architecture
React client → REST API (Express) → Mongoose → MongoDB

    client/src   api.js, main.jsx, Auth.jsx, Board.jsx, style.css
    server/src   models.js, http.js, routes/, app.js, index.js
    server/test  api.test.js

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Get a token |
| GET | /api/team | Team, invite code, members |
| GET, POST | /api/tasks | List (optional `?status=`), create |
| PATCH, DELETE | /api/tasks/:id | Update, delete |

## Setup and run on localhost
Needs Node.js 20.6+ and MongoDB running locally (or a MongoDB Atlas URL).

    git clone https://github.com/venkateshuppari/Tasknest.git
    cd Tasknest/server
    npm install
    cp .env.example .env    # then set MONGO_URL and JWT_SECRET
    npm start

In a second terminal, from the `Tasknest` folder:

    cd client
    npm install
    npm run dev

### Check that it is running
1. The server terminal shows `API on http://localhost:5000`.
2. Open http://localhost:5173 and create an account and team.
3. Add a task, edit it, move it, then refresh. The change should remain.

## Testing
    cd server
    npm test

Uses a local `tasknest_test` database (or `TEST_MONGO_URL`), which is **erased** on each run. Covers registration, login, auth, validation, the task workflow and team isolation.

## Known limitations
- Token is kept in localStorage, so an XSS bug could expose it
- No rate limiting, password reset, or member removal
- No live updates; refresh to see teammates' changes
- No automated frontend tests

## Screenshots
![Task board](board.png)

![Passing tests](tests.png)

## AI development experience
An AI assistant (Claude) generated the initial code and the title-editing feature. I then used Code0 for the tasks below.

### Code0
| Task | What Code0 did | What I verified | Outcome |
|---|---|---|---|
| Understanding team isolation | Traced how `req.user.team` restricts reads and writes | Compared it with the queries in `tasks.js` | Explanation was correct; no code change |
| Security review of `auth.js` | Flagged short invite codes, then lengthened them from 4 to 8 bytes | Checked the changed line and ran `npm test` | Change kept; rate limiting is still a limitation |
| Testing | Added a test for assigning a task to a user from another team | Ran `npm test` | Test passes; invalid assignee returns 400 |
