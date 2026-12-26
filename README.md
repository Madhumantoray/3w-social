# 3W Social

A minimal black-and-white public social feed built with **React (Vite)**, **Material UI**, **Node.js**, **Express**, **MongoDB Atlas**, and **Cloudinary**.

Users can browse the public feed without logging in, create an account or sign in with email and password, publish text-only / image-only / combined posts, like posts with optimistic UI updates, comment inline without reloading the feed, and paginate through older posts using cursor pagination.

## Live Links

- **Frontend (Vercel):** `https://<your-vercel-app>.vercel.app` _(replace after deploying)_
- **Backend API (Render):** `https://<your-render-service>.onrender.com` _(replace after deploying)_

> **Note:** Render's free web service sleeps when idle, so the very first request after inactivity can take **up to ~60 seconds** to wake up. Subsequent requests respond immediately.

## Tech Stack

- **Frontend:** React (Vite), Material UI, React Router, Axios, Manrope font (no Tailwind)
- **Backend:** Node.js, Express, Mongoose, JWT, bcryptjs, Multer
- **Database:** MongoDB Atlas (`users` and `posts` collections only)
- **Media Storage:** Cloudinary (in-memory Multer streaming — nothing is saved to Render's ephemeral disk)
- **Hosting:** Vercel (frontend), Render (backend)

## Features

- Email signup, login, and logout with JWT authentication and bcrypt password hashing
- Public feed accessible without logging in
- Create posts with text, an image (up to 5 MB: JPEG, PNG, WebP, GIF), or both; empty posts are rejected
- Atomic MongoDB like toggle (`$pull` / `$push`) with instant optimistic UI update and rollback on failure
- Inline comments appended directly from the server response without reloading the feed
- Cursor-based pagination (`_id` descending with `before` cursor and `limit + 1` lookahead) to prevent duplicates when new posts arrive
- Responsive black-and-white layout (`#000000`, `#FFFFFF`, `#F5F5F5`, `#666666`, `#E4E4E4`) styled with a single typeface (**Manrope**)
- Loading skeletons, inline validation, error handling with retry, and empty states

## Project Structure

```text
3w-social/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js
│   │   │   └── cloudinary.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   └── Post.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   ├── upload.js
│   │   │   └── error.js
│   │   ├── controllers/
│   │   │   ├── auth.js
│   │   │   └── posts.js
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   └── posts.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   └── Feed.jsx
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   ├── CreatePost.jsx
│   │   │   ├── PostCard.jsx
│   │   │   └── CommentList.jsx
│   │   ├── theme.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vercel.json
│   ├── vite.config.js
│   ├── .env.example
│   └── package.json
└── README.md
```

## Database Collections

### `users`
```js
{
  username: String,     // unique
  email: String,        // unique, lowercase
  passwordHash: String,
  createdAt: Date
}
```

### `posts`
```js
{
  author: { userId: ObjectId, username: String },
  text: String,
  imageUrl: String,
  likes: [{ userId: ObjectId, username: String }],
  comments: [{ userId: ObjectId, username: String, text: String, createdAt: Date }],
  createdAt: Date
}
```

Like and comment counts are derived from the lengths of `likes` and `comments`.

## API Reference

| Method | Route | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | No | Health check endpoint |
| `POST` | `/api/auth/signup` | No | Create account, returns `{ token, user }` |
| `POST` | `/api/auth/login` | No | Authenticate user, returns `{ token, user }` |
| `GET` | `/api/posts?limit=10&before=<id>` | No | Fetch public feed with cursor pagination (`nextCursor`) |
| `POST` | `/api/posts` | Yes | Multipart upload: `text`, `image` (at least one required) |
| `POST` | `/api/posts/:id/like` | Yes | Atomically toggle like for the current user |
| `POST` | `/api/posts/:id/comments` | Yes | Add a comment to a post |

## Local Setup

### Prerequisites
- Node.js 18+
- A MongoDB Atlas cluster (or local MongoDB URI)
- A Cloudinary account (free tier works)

### 1. Backend
```bash
cd backend
cp .env.example .env
# Fill in MONGO_URI, JWT_SECRET, CLIENT_URL, and Cloudinary credentials
npm install
npm run dev
```
The API starts at `http://localhost:5000`.

### 2. Frontend
```bash
cd frontend
cp .env.example .env
# Ensure VITE_API_URL=http://localhost:5000
npm install
npm run dev
```
The app starts at `http://localhost:5173`.

## Deployment Guide

### MongoDB Atlas
1. Create a free M0 cluster and a database user with a strong password.
2. Under **Network Access**, add `0.0.0.0/0` so Render can connect.
3. Copy the connection string for `MONGO_URI`.

### Backend (Render)
1. Create a new **Web Service** connected to this repository.
2. Configure:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `node src/server.js`
3. Set environment variables:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `CLIENT_URL` _(exact Vercel URL, e.g. `https://your-app.vercel.app`)_
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`

### Frontend (Vercel)
1. Import this repository into Vercel.
2. Configure:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite
   - **Environment Variable:** `VITE_API_URL` = your Render service URL (no trailing slash)
3. `frontend/vercel.json` is already included so client-side routes (`/login`, `/signup`) work cleanly on page refreshes.
4. Once deployed, update `CLIENT_URL` on Render to match the exact Vercel URL.

## Screenshots

_Add screenshots of your deployed app here (feed, create post with image, comments, mobile view, login/signup)._

<!--
![Feed](./screenshots/feed.png)
![Mobile](./screenshots/mobile.png)
-->

## Security Checklist
- `.env` files are gitignored in both root, `backend/`, and `frontend/`.
- Only `.env.example` templates are committed.
- CORS is restricted to the configured `CLIENT_URL` origin.
- Passwords are stored exclusively as bcrypt hashes.
