# Image Style AI

Premium full-stack web app for transforming uploaded images into curated AI styles.

## Stack

- Next.js App Router + TypeScript
- Tailwind CSS
- Prisma + PostgreSQL
- Clerk authentication
- Cloudinary storage
- OpenAI Images API integration
- Docker + Docker Compose deployment

## Features

- Guest generation limit: 3 images
- Logged-in generation limit: 10 images
- Anonymous session tracking via secure cookie
- Logged-in dashboard with generation history and remaining credits
- Premium responsive SaaS UI
- Graceful fallback when OpenAI image generation fails

## Local setup

1. Copy `.env.example` to `.env` and fill in your real credentials.
   After changing environment variables, restart the dev server so Next.js picks up the new values.
2. Install dependencies:

```bash
npm install
```

3. Start PostgreSQL locally or use Docker Compose.
4. Generate Prisma client and push the schema:

```bash
npm run db:generate
npm run db:push
```

5. Start the dev server:

```bash
npm run dev
```

Open the app at `http://localhost:3000`.

## Docker deployment

1. Create `.env` from `.env.example` and set production values.
2. Build and run:

```bash
docker compose up --build -d
```

The app container runs `prisma migrate deploy` on startup, and this repo already includes an initial migration.

## Production notes

- Put the app behind a reverse proxy such as Nginx or Caddy with HTTPS.
- Use managed PostgreSQL and Cloudinary credentials in production.
- If you use a pooler URL at runtime, keep `DATABASE_URL` for the runtime connection and use a separate `DIRECT_URL` only for migrations when your provider requires it.
- Consider adding rate limiting, observability, and paid-plan billing before launch.
