# Next.js Authentication System

A complete full-stack authentication system built with Next.js (App Router), MongoDB Atlas, bcrypt, Zod, and HTTP-only JWT cookies.

## Live URL

`https://your-deployment-url.vercel.app` _(replace with your deployed URL)_

## Features

- User registration with server-side Zod validation and duplicate email protection (`409 Conflict`)
- Password hashing using `bcryptjs` (10 salt rounds)
- User login with generic `401` error responses to prevent account enumeration
- Stateless session management using HS256 JWTs (`jose`) stored in `httpOnly` cookies
- Route protection via Next.js 16 `proxy.js` (redirects unauthenticated users from `/dashboard` to `/login`, and authenticated users from `/login` or `/signup` to `/dashboard`)
- Server-rendered protected dashboard displaying the signed-in user's name and email, plus logout

## Tech Stack

- **Framework:** Next.js 16 (App Router, JavaScript)
- **Database:** MongoDB Atlas via `mongoose`
- **Password Hashing:** `bcryptjs`
- **JWT:** `jose`
- **Validation:** `zod`
- **Styling:** Plain CSS

## Setup Steps

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Configure environment variables:**

   Copy `.env.example` to `.env.local` and fill in your values:

   ```bash
   cp .env.example .env.local
   ```

   ```env
   MONGODB_URI=your_mongodb_atlas_connection_string
   JWT_SECRET=your_long_random_secret_key
   ```

   > You can generate a strong `JWT_SECRET` with:
   > `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

3. **Run the development server:**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

4. **Production build & lint:**

   ```bash
   npm run lint
   npm run build
   ```

## How Auth Works

1. **Signup & Login (`app/api/signup/route.js`, `app/api/login/route.js`):**
   - Inputs are validated on the server with `zod`.
   - Passwords are never stored or returned in plain text; `bcryptjs` hashes passwords before saving to MongoDB and compares hashes on login.
   - On successful signup or login, `lib/auth.js` signs an HS256 JWT containing `{ id, email, name }` with a 7-day expiration using `jose`.
   - The token is sent back in an `httpOnly`, `sameSite: "lax"`, `path: "/"` cookie named `token` (`secure: true` in production), preventing client-side JavaScript (`localStorage` / `document.cookie`) from reading it.

2. **Route Protection (`proxy.js`):**
   - In Next.js 16, `proxy.js` intercepts requests matching `/dashboard/:path*`, `/login`, and `/signup`.
   - It reads the `token` cookie and verifies it with `verifyToken()` (`jose`), which works safely inside the proxy layer.
   - Requests to `/dashboard/*` without a valid token are redirected to `/login`.
   - Requests to `/login` or `/signup` with a valid token are redirected to `/dashboard`.

3. **Dashboard & Logout (`app/dashboard/page.jsx`, `app/api/logout/route.js`):**
   - The dashboard is a Server Component that reads the cookie via `await cookies()`, verifies the JWT again on the server, and renders the user's name and email.
   - Logging out sends a `POST /api/logout` request, which overwrites the `token` cookie with `maxAge: 0` and redirects the user to `/login`.
