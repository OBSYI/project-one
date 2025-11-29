# Project One

A modern web application built with Next.js, TypeScript, Prisma, and SQLite.

## Features

- 🚀 **Next.js 14** - App Router, streaming routes, client/server composition
- 🎨 **State-of-the-art UI** - Cinematic marketing site with theme toggle
- 🧭 **Launch Console** - Interactive auth-enabled cockpit at `/console`
- 💾 **Prisma ORM** - SQLite database with relational data + auth fields
- 🔌 **RESTful + Auth APIs** - CRUD for posts, users, and sign-in/sign-up flows

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up the database:
```bash
npx prisma generate
npx prisma db push
npx prisma db seed
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── auth/        # Sign-up / sign-in routes
│   │   ├── posts/       # Posts CRUD
│   │   └── users/       # User listing + creation
│   ├── components/      # Theme provider + toggle
│   ├── console/         # Launch Console experience
│   ├── page.tsx         # Landing page
│   ├── layout.tsx       # Root layout + theme provider
│   └── globals.css      # Global theme tokens
├── lib/prisma.ts        # Prisma client singleton
├── prisma/
│   ├── schema.prisma    # Database schema
│   └── seed.ts          # Seed script (tsx)
└── package.json
```

## API Endpoints

### Posts
- `GET /api/posts` - Get all posts
- `POST /api/posts` - Create a new post
- `GET /api/posts/[id]` - Get a specific post
- `PUT /api/posts/[id]` - Update a post
- `DELETE /api/posts/[id]` - Delete a post

### Users
- `GET /api/users` - Get all users (passwords omitted)
- `POST /api/users` - Admin-style user creation (requires password, hashes with bcrypt)

### Auth
- `POST /api/auth/signup` - Create an account + returns session token
- `POST /api/auth/signin` - Validate credentials + rotates session token

> Both auth endpoints hash passwords using `bcryptjs` and update `lastLogin` timestamps.

## Database Schema

- **User**
  - `id`, `email`, `name`
  - `password` (hashed via bcrypt), `role`, `lastLogin`
  - `createdAt`, `updatedAt`
- **Post**
  - `id`, `title`, `content`, `published`
  - `authorId` (optional), `createdAt`, `updatedAt`

Seeded accounts live in `prisma/seed.ts` with a hashed `Password123!`.

## Launch Console

- Navigate to [`/console`](http://localhost:3000/console) from the hero CTA.
- Create an account (or use an existing one) — the UI stores a mock session token in `localStorage`.
- The console showcases auth flows, status panels, and a dynamic activity feed powered by the same API surface you can extend.

## Scripts

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Technologies

- Next.js 14
- React 18
- TypeScript
- Prisma + SQLite
- `next-themes` for light/dark switching
- `bcryptjs` for secure password hashing


