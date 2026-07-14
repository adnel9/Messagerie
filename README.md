# Messagerie

> Real-time group messaging — built with Node.js, React, and Socket.IO.

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2022-F7DF1E?logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4-010101?logo=socket.io)
![SQLite](https://img.shields.io/badge/SQLite-Sequelize-003B57?logo=sqlite&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![Cypress](https://img.shields.io/badge/Cypress-E2E-69D3A7?logo=cypress&logoColor=black)
![License](https://img.shields.io/badge/license-ISC-blue)

<br />

![App screenshot — group chat](./screenshots/08_backend_team_chat.png)

---

Messagerie is a full-stack web application for real-time group messaging. Users can create groups, manage members, and exchange messages that are instantly delivered to all participants via WebSockets. A built-in admin panel lets group owners control membership without leaving the chat.

---

## Features

- **Real-time messaging** — Socket.IO pushes messages and group events to every connected client instantly, with no polling
- **JWT authentication** — Stateless JWS HS256 tokens, verified on every protected route via middleware
- **Role-based access control** — Three access levels: group owner, member, and site admin; enforced server-side on every endpoint
- **Group management** — Create groups, add/remove members; ownership is protected and cannot be overridden by regular members
- **Strong password policy** — Enforced at registration: minimum 8 characters with uppercase, lowercase, digit, and special character
- **REST API with Swagger docs** — Auto-generated OpenAPI documentation served at `/doc`
- **End-to-end tested** — Cypress suite covers auth flows, group creation, member management, and message sending
- **Polished dark UI** — Custom design system (coal + copper palette, DM Sans / DM Mono typography, smooth CSS animations)

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Backend** | Node.js · Express · Sequelize ORM · SQLite · Socket.IO · JWS (HS256) · bcrypt · swagger-autogen |
| **Frontend** | React 18 · Vite 5 · Tailwind CSS v4 · Socket.IO client |
| **Testing** | Jest + supertest (API) · Cypress (E2E) |
| **Deployment** | Scalingo PaaS |

---

## Architecture

```mermaid
flowchart LR
    Browser["Browser\n(React + Socket.IO client)"]

    Browser -->|"REST — x-access-token header"| API
    Browser <-->|"WebSocket"| SIO

    subgraph Server ["Express Server"]
        API["REST API\n(routes → controllers)"]
        SIO["Socket.IO\n(real-time events)"]
    end

    API --> ORM["Sequelize ORM"]
    SIO --> ORM
    ORM --> DB[("SQLite")]
```

The React client authenticates via REST and stores a JWS token in memory. All subsequent API calls include the token in the `x-access-token` header. A parallel WebSocket connection receives push events (`new message`, `new group`, `group removed`, `new member list`) so every open tab stays in sync without any client-side polling.

---

## Screenshots

<table>
  <tr>
    <td align="center" width="48%">
      <img src="./screenshots/01_login_page.png" alt="Login / Register" />
      <br /><sub>Login &amp; registration — tabbed auth UI</sub>
    </td>
    <td align="center" width="48%">
      <img src="./screenshots/10_admin_panel_members.png" alt="Admin panel" />
      <br /><sub>Admin panel — group member management</sub>
    </td>
  </tr>
  <tr>
    <td align="center" colspan="2">
      <img src="./screenshots/11_new_group_input.png" alt="Create group" width="60%" />
      <br /><sub>Group creation flow</sub>
    </td>
  </tr>
</table>

---



## Running Locally

**Prerequisites:** Node.js 18+

### Backend

```bash
cd backend

# Set environment variables in backend/.env:
# PORT=3000
# DB=bd.sqlite
# SECRET=your_secret
# TOKENSECRET=your_token_secret
# FRONTEND_URL=http://localhost:5173

npm run setup       # install deps + generate Swagger docs + seed DB
npm run startdev    # start with nodemon (no DB reset on restart)
```

API: `http://localhost:3000` · Swagger UI: `http://localhost:3000/doc`

### Frontend

```bash
cd frontend

# Set environment variables in frontend/.env:
# VITE_API_URL=http://localhost:3000

npm install
npm run dev         # http://localhost:5173
```

### Tests

```bash
# Backend — Jest + supertest (isolated test DB)
cd backend && npm test

# Frontend — Cypress E2E (requires the app to be running)
cd frontend && npx cypress open
```

---
## Environment Variables

Copy the provided `.env.example` files and fill in real values before running either app locally.

### Backend (`backend/.env`)

| Variable | Required | Description | Example |
|---|---|---|---|
| `DB` | Yes | SQLite database filename (relative to `backend/`) | `bd.sqlite` |
| `PORT` | Yes | Port the Express server listens on | `3000` |
| `TOKENSECRET` | Yes | Secret used to sign and verify JWS HS256 auth tokens | `openssl rand -hex 32` |
| `FRONTEND_URL` | No | Allowed CORS origin for the React dev server | `http://localhost:5173` |

> Generate secure token secrets with: `openssl rand -hex 32`

### Frontend (`frontend/.env`)

| Variable | Required | Description | Example |
|---|---|---|---|
| `VITE_API_URL` | Yes | Base URL of the backend API (no trailing slash) | `http://localhost:3000` |

> In production, set `VITE_API_URL` to your deployed backend URL before running `npm run build`.

---

## Deployment

The backend is deployed on **[Scalingo](https://scalingo.com/)** using a standard `Procfile` (`web: npm start`).

Live API: **https://adnanov.osc-fr1.scalingo.io/**

The frontend can be built with `npm run build` and served from any static host — set `VITE_API_URL` to the deployed backend URL.

---

## Skills Demonstrated

- **Full-stack ownership** — end-to-end responsibility from DB schema to REST API design to React UI
- **Real-time systems** — bidirectional Socket.IO communication with server-side broadcast and reactive client updates
- **Security engineering** — stateless JWT auth, bcrypt password hashing, role-based middleware, multi-layer input validation
- **Testing discipline** — Jest integration tests against an isolated SQLite test DB; full user-flow E2E coverage with Cypress
- **API design** — RESTful resource modeling, auto-generated Swagger documentation, consistent error response contract
