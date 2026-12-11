# Restaurant Table Reservation System (BTIN331)

Full-stack **Express.js + React** application implementing **Problem Statement 7: Restaurant Table Reservation System** with zero external database setup (all records are persisted automatically in local JSON files under `backend/src/data/`).

## Tech Stack
- **Backend:** Node.js, Express.js, JSON file persistence (`users.json`, `tables.json`, `reservations.json`), `bcryptjs`, `jsonwebtoken`, `express-validator`, `morgan`, `cors`
- **Frontend:** React 18 (Vite), React Router, Axios (with JWT interceptors), Context API

## Quick Start (Zero Database Setup)

### 1. Start Backend (`http://localhost:5005`)
```bash
cd backend
npm install
npm start
```
On first startup, the backend automatically creates and seeds `backend/src/data/` with:
- **Admin:** `admin@restaurant.com` / `Admin@123`
- **Customer:** `customer@restaurant.com` / `Customer@123`
- **6 Sample Tables:** `T-01` through `T-06`

### 2. Run Automated API Tests
```bash
cd backend
npm run test:api
```

### 3. Start Frontend (`http://localhost:5175`)
```bash
cd frontend
npm install
npm run dev
```

## Live Deployment (No Atlas / Supabase Needed)
1. **Backend (Render / Railway):** Deploy `backend/` with Start Command `npm start`, `JWT_SECRET=<any-secret>`, and `CLIENT_URL=<your-frontend-url>` (optional — CORS allows requests if omitted).
2. **Frontend (Vercel / Netlify):** Deploy `frontend/` with Build Command `npm run build`, Output Directory `dist`, and `VITE_API_URL=<your-backend-url>/api`.

## Postman Collection
Import `postman_collection.json` from the repository root into Postman to test all endpoints for **Checkpoint 1**.
