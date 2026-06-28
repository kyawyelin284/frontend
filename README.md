# Meeting Room Booking — Frontend

React + TypeScript single-page app for the Meeting Room Booking System. Provides a
dashboard to switch between users, create/view/delete bookings, manage users (admin),
and view a usage summary (owner/admin) — with role-based UI and toast notifications.

## Tech stack
- React 18 + TypeScript
- Vite (dev server + build)
- Tailwind CSS
- shadcn/ui components (Radix primitives) + lucide-react icons

## Setup

```bash
npm install

# optional: configure the backend URL (defaults to http://localhost:4000)
cp .env.example .env

npm run dev          # http://localhost:5173
```

Then open http://localhost:5173 and pick a user from the **Login / Switch User**
dropdown. The backend must be running (see `../backend`).

## Scripts
- `npm run dev` — Vite dev server with HMR.
- `npm run build` — type-check (`tsc -b`) + production build to `dist/`.
- `npm run preview` — serve the production build locally.

## Environment variables

| Variable             | Default                  | Description                              |
|----------------------|--------------------------|------------------------------------------|
| `VITE_API_BASE_URL`  | `http://localhost:4000`  | Backend base URL (no trailing slash).    |

`.env` is gitignored; copy `.env.example` and edit as needed. In production
(Vercel) set `VITE_API_BASE_URL` to your deployed backend URL.

## How it works
- **Auth is mocked:** selecting a user stores their `id` in `localStorage`; every
  API request sends it as the `x-user-id` header. There are no passwords.
- **Role-based UI:** delete buttons, the summary panel, and the user-management
  panel only render when the active user's role permits the action. All checks are
  ultimately enforced by the backend.
- **Times:** entered via `datetime-local` (your local timezone), converted to ISO
  UTC before sending, and rendered back in local time. Back-to-back bookings are
  allowed.
- **Errors:** validation/permission/overlap messages from the backend are surfaced
  via toast notifications.

## Project structure

```
frontend/
├── index.html
├── src/
│   ├── main.tsx                  # App bootstrap + UserProvider
│   ├── App.tsx                   # Dashboard layout
│   ├── types.ts                  # Shared types
│   ├── lib/
│   │   ├── api.ts                # Typed fetch client (sends x-user-id)
│   │   └── utils.ts              # cn(), date/time helpers
│   ├── context/UserContext.tsx   # Active user state + user list
│   └── components/
│       ├── UserSwitcher.tsx      # Login / switch user dropdown + role badge
│       ├── BookingForm.tsx       # Create booking
│       ├── BookingList.tsx       # List + role-gated delete
│       ├── SummaryPanel.tsx      # Owner/admin usage summary
│       ├── UserManagement.tsx    # Admin user CRUD + role change
│       └── ui/                   # shadcn/ui components
├── vercel.json                   # SPA rewrites
├── tailwind.config.js
└── vite.config.ts
```

## Deployment (Vercel)
Import the repo in Vercel, set **Root Directory** to `frontend`, framework preset
**Vite**, and add `VITE_API_BASE_URL` pointing to your deployed backend. `vercel.json`
provides SPA rewrites. See the root `README.md` for full steps.
# frontend
