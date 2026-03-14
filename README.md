# Serve & Social

Modern tennis court & coach booking web app.

## Tech

- Next.js 14 (App Router) + TypeScript
- TailwindCSS
- Zustand
- Prisma + PostgreSQL (or Supabase Postgres)

## Getting started

1. Install dependencies

```bash
npm install
```

2. Configure environment

```bash
cp .env.example .env
```

Set `DATABASE_URL` to your Postgres connection string.

3. Generate Prisma client + run migrations

```bash
npm run prisma:generate
npm run prisma:migrate
```

4. Start dev server

```bash
npm run dev
```

## Routes

- Member client: `/courts`, `/booking`, `/coaches`
- Admin dashboard: `/admin/dashboard`, `/admin/courts`, `/admin/coaches`, `/admin/bookings`, `/admin/members`

