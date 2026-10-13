# InfoBullets — Premium Modern-Tech News Aggregator Portal

> **Full-Stack Web Development Semester Project**  
> Built with React + Vite, Node.js + Express, MongoDB Atlas, and a Hybrid RSS Aggregation Engine.

---

## 📌 Project Overview
**InfoBullets** is an editorial news portal inspired by Google News and Inoreader, engineered with its own distinctive dark-tech visual identity. It aggregates live breaking dispatches across **Artificial Intelligence, Technology, Business & Markets, Science & Space, World News, and Sports**, while providing user authentication, personalized reading preferences, and persistent article bookmarking.

---

## 🛠️ Tech Stack & Architecture

- **Frontend**: React 18 + Vite (SPA)
- **Styling**: Vanilla CSS Design Tokens (Obsidian Tech theme, glassmorphism, responsive CSS Grid)
- **Icons & Motion**: Lucide React + Motion
- **Backend API**: Node.js + Express REST API (Security headers via Helmet, CORS, Morgan logging)
- **Database**: MongoDB Atlas via Mongoose (with automated fallback store for offline evaluations)
- **Authentication**: Stateless JSON Web Tokens (JWT) with salted password hashing (`bcryptjs`)
- **News Engine**: **Hybrid RSS Aggregator** (`rss-parser`) + In-Memory Caching (`node-cache` with 15-minute TTL)
- **Rate Limiting**: `express-rate-limit` protecting both news proxy and authentication endpoints

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js** v18+ installed

### 2. Running Backend Server
```bash
cd server
npm install
npm run dev
```
*The server starts on `http://localhost:5000`. Test the health check at `http://localhost:5000/api/health`.*

### 3. Running Frontend Client
```bash
cd client
npm install
npm run dev
```
*The client launches on `http://localhost:5173`. Vite reverse-proxies all `/api/*` calls to the Express server.*

### 4. Running from Root
```bash
# In separate terminal tabs:
npm run server
npm run client
```

---

## 🔒 Security & API Architecture

```
[ Browser / React App ]
         │ (No API keys exposed in browser bundle or network tab)
         ▼
[ Express Proxy Layer (/api/news) ]
         │ (Rate limiting, CORS validation, In-Memory TTL Cache)
         ▼
[ External News Providers / Google News RSS ]
```

1. **Zero Key Leakage**: Third-party providers are never contacted directly by client browsers.
2. **CORS & Rate-Limit Shield**: Server caches incoming responses for 15 minutes. 100 students or examiners browsing the site simultaneously make only 1 external request per 15 minutes.
3. **Password Security**: Passwords are never stored in plaintext; salted with 10 rounds of `bcryptjs`.

---

## 🗄️ Database & Environment Configuration

### `server/.env`
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/infobullets?retryWrites=true&w=majority
JWT_SECRET=infobullets_super_secret_jwt_key_2026
CACHE_TTL_SECONDS=900
```

> **Note for Grading / Offline Testing**: If `MONGODB_URI` is left blank, InfoBullets automatically engages a resilient in-memory store so registration, login, and bookmarks work out of the box without crashing.

---

## 📡 API Endpoints Reference

### News Endpoints
- `GET /api/news?category=ai&page=1&limit=16` — Fetch categorized news stream
- `GET /api/news?q=neural+networks` — Keyword search across breaking dispatches
- `GET /api/news/categories` — List available news beats with metadata
- `GET /api/news/:id` — Retrieve single article by deterministic ID

### Authentication Endpoints
- `POST /api/auth/register` — Create account (`{ name, email, password }`)
- `POST /api/auth/login` — Sign in (`{ email, password }`)
- `GET /api/auth/me` — Protected profile lookup (`Authorization: Bearer <token>`)
- `PUT /api/auth/preferences` — Update user categories and density mode

### Bookmarks Endpoints *(Protected)*
- `GET /api/bookmarks` — List all saved stories for logged-in user
- `POST /api/bookmarks` — Save story to reading list
- `DELETE /api/bookmarks/:articleId` — Remove story from reading list

---

## 🧪 Demo Credentials for Quick Evaluation
The **Sign In** modal features a one-click **"Autofill Demo Account"** button:
- **Email**: `alex@example.com`
- **Password**: `password123`
