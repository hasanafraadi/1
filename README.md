# Designer portfolio

Two personal sites from one Payload app. See `spec.md` and `plan.md`.

## Stack

- Next.js 16 + Payload 3 website template
- PostgreSQL
- Admin at `/admin`
- Public routes: `/`, `/work`, `/work/[slug]`, `/about`, `/contact`, `/posts`

## Local setup

1. Copy env file and set secrets:

```bash
cp .env.example .env
```

2. Start Postgres (local install or Docker):

```bash
docker compose up -d postgres
# or use your own Postgres and set DATABASE_URL in .env
```

3. Install and run:

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000 for the site and http://localhost:3000/admin for the admin.

`docker compose up` also starts the app with Postgres. The compose file uses pnpm and PostgreSQL.
