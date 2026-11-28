# CollabBoard

A real-time collaborative Kanban board for teams. Build, organize, and share project workflows with live updates across connected users.

## Overview

CollabBoard is a full-stack application that combines a TypeScript React frontend with an Express backend and PostgreSQL persistence (via Prisma). It supports user authentication, board creation, task management, drag-and-drop interactions, and real-time synchronization using Socket.io.

## Tech Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS, Zustand
- Backend: Node.js, Express, TypeScript, Socket.io
- Database: PostgreSQL with Prisma ORM
- Authentication: JWT access tokens + rotating refresh tokens in httpOnly cookies
- Realtime: WebSockets with Socket.io

## Features

- User registration and login
- Secure sessions: short-lived access token, refresh token rotation, and server-side logout (refresh tokens are stored hashed and revoked on logout)
- Create and manage boards, lists, and cards
- Drag-and-drop card movement between lists, including drag-to-trash
- Live board updates for connected clients via Socket.io rooms (one room per board)
- Team collaboration: join a shared board as a member
- Access control: only a board's owner and members can view or modify it
- Input validation and protected API routes

## Architecture

```mermaid
flowchart LR
    subgraph Client["Browser"]
        UI["React + Vite UI<br/>Tailwind CSS"]
        Store["Zustand store"]
        SC["Socket.io client"]
        UI <--> Store
        Store <--> SC
    end

    subgraph Server["Express backend (Node.js + TypeScript)"]
        MW["Auth middleware<br/>JWT verification"]
        Routes["Routes + controllers<br/>auth / boards / lists / cards"]
        SIO["Socket.io server<br/>room per board"]
        Prisma["Prisma ORM"]
        MW --> Routes
        Routes --> Prisma
        Routes -- "emit board_mutated_remote" --> SIO
    end

    DB[("PostgreSQL<br/>users, boards, lists,<br/>cards, members, refresh tokens")]

    UI -- "REST API (HTTPS + cookies)" --> MW
    SC <-- "WebSocket" --> SIO
    Prisma --> DB
```

**How a card move flows:**

1. The user drags a card and the frontend calls the move-card endpoint.
2. The backend verifies the user's access, calculates the card's new position, and updates PostgreSQL.
3. The server emits an event to the board's Socket.io room.
4. Other connected clients receive the event and update their UI.

## Repository Structure

- `backend/` - Express API, Prisma schema and database connection, auth, board routes, and Socket.io server
- `frontend/` - React app, UI components, pages, API client, and state management

## Local Setup

### Prerequisites

- Node.js 18+
- A PostgreSQL database (local or hosted)

### 1. Backend

```bash
cd backend
npm install
```

Create `backend/.env` with:

```env
PORT=5000
DATABASE_URL=your_postgres_url
JWT_SECRET=your_secret
CLIENT_URL=http://localhost:5173
```

Apply the database schema, then start the server:

```bash
npx prisma migrate dev
npm run dev
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Create `frontend/.env` with:

```env
VITE_BACKEND_URL=http://localhost:5000
```

### 3. Open the app

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`

## Available Scripts

### Backend

- `npm run dev` - Start backend server in development mode
- `npm run build` - Compile backend TypeScript
- `npm start` - Run the compiled backend server

### Frontend

- `npm run dev` - Start the Vite development server
- `npm run build` - Build the frontend for production
- `npm run preview` - Preview the production build locally

## Notes

- Make sure PostgreSQL is running and accessible using the `DATABASE_URL` value.
- Keep `JWT_SECRET` secure and do not commit `.env` files to version control.
- Auth cookies are marked `secure` when `NODE_ENV=production`, so production deployments must use HTTPS.
- If using a remote backend or deployment, update `VITE_BACKEND_URL` and `CLIENT_URL` accordingly.