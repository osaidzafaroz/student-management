# Student Management System (MERN)

## Requirements
Node.js 18+ aur MongoDB (local ya MongoDB Atlas).

## Setup
### 1. Backend
cd server
npm install
cp .env.example .env     # zaroorat ho to MONGO_URI change karein
npm run dev              # http://localhost:5000

### 2. Frontend (naye terminal mein)
cd client
npm install
npm run dev              # http://localhost:5173

## API
GET    /api/students?q=term   - list / search
GET    /api/students/stats    - dashboard stats
POST   /api/students          - add
PUT    /api/students/:id      - update
DELETE /api/students/:id      - delete
