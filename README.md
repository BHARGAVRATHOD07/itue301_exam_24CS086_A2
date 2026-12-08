# MediSlot — Clinic Appointment Booking System

Full-stack clinic appointment booking platform built with **React (Vite)**, **Express.js**, **MongoDB + Mongoose**, **JWT**, **node-cache**, and **Node.js EventEmitter**.

---

## Run Instructions

### 1. MongoDB Setup & Seeding
Ensure MongoDB is running locally (default `mongodb://127.0.0.1:27017/medislot`) or provide a MongoDB Atlas URI in `backend/.env`.

```bash
cd backend
cp .env.example .env
npm install
npm run seed
```

Seeded doctor login for testing:
- **Email:** `doctor@medislot.com`
- **Password:** `Doctor@123`

### 2. Backend
```bash
cd backend
npm start   # runs node server.js on http://localhost:5000
```

### 3. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev   # runs Vite dev server on http://localhost:5173
```

---

## Task 2: Lazy Loading Bundle Size Comparison

Measured with `npm run build` (`vite build`):

| Build Variant | Main JS Bundle (`index-*.js`) | Lazy Chunk (`DoctorPanel-*.js`) |
| --- | --- | --- |
| Before `React.lazy` | `271.32 kB` (gzip: `85.52 kB`) | None |
| After `React.lazy` + `Suspense` | `272.65 kB` (gzip: `86.13 kB`) | `0.68 kB` (gzip: `0.39 kB`) |

---

## Task 3: Richardson Maturity Model

**Level Reached:** **Level 2 (HTTP Verbs & Status Codes)**

The MediSlot API models domain entities as resource URIs (`/api/v1/doctors`, `/api/v1/appointments/:id/cancel`) and uses appropriate HTTP methods (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not implement HATEOAS hypermedia links in responses, so it does not reach Level 3.

---

## Task 5: Caching & Scaling Analysis

### Cache Response-Time Evidence (`GET /api/v1/doctors`)
Record 3 `X-Cache: MISS` and 3 `X-Cache: HIT` response times in Postman:

| Request | MISS Time (ms) | HIT Time (ms) |
| --- | --- | --- |
| 1 | _Record in Postman_ | _Record in Postman_ |
| 2 | _Record in Postman_ | _Record in Postman_ |
| 3 | _Record in Postman_ | _Record in Postman_ |
| **Average** | **— ms** | **— ms** |

### Scaling Analysis (3 Backend Instances Behind a Load Balancer)
When running 3 stateless Express instances behind a load balancer, in-memory `node-cache` is isolated per process, causing cache inconsistency and stale reads after `PATCH /doctors/:id` invalidates only one instance's cache—replace it with a shared **Redis** cache. Similarly, an in-process `EventEmitter` only runs reminders inside the instance that handled the request and loses jobs on process crash—replace it with a durable external queue/broker (e.g., **BullMQ / Redis** or **RabbitMQ**). Finally, the `findOne` + `create` slot-clash check has a race condition when two instances book the same slot simultaneously—enforce uniqueness at the database layer using a **MongoDB partial unique index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` for `status: { $ne: 'cancelled' }` so all instances remain truly stateless.
