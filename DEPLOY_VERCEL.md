# Deploying Dhwani Homes to Vercel

This project is configured to deploy as a single Vercel project:

- The Vite frontend builds to `artifacts/dhwani-homes/dist/public`.
- The Express API is wrapped as a single serverless function at `api/index.ts`.
- All `/api/*` requests are rewritten to that function via `vercel.json`.

## 1. Push the repo to GitHub (or GitLab/Bitbucket)

Vercel deploys from a git repository.

## 2. Import the repo into Vercel

In the Vercel dashboard, **Add New → Project → Import** the repo.

- **Framework Preset:** Other
- **Root Directory:** leave as the repo root (do not point to `artifacts/dhwani-homes`)
- Vercel will detect `vercel.json` and use its `buildCommand` / `outputDirectory`.
- Vercel will detect `pnpm-lock.yaml` and use pnpm automatically.

## 3. Environment Variables

Set these in **Project → Settings → Environment Variables** for `Production`,
`Preview`, and `Development`:

| Name | Example | Notes |
| --- | --- | --- |
| `DATABASE_URL` | `postgresql://user:pass@host:5432/db?sslmode=require` | A Postgres connection string. Neon, Supabase, or Vercel Postgres all work. |
| `JWT_SECRET` | a 32+ character random string | Used to sign session cookies. Generate with `openssl rand -hex 32`. |
| `AUTH_USERNAME` | `test` | The single static login username. |
| `AUTH_PASSWORD` | `test` | The single static login password. |
| `GEMINI_API_KEY` | your Google AI Studio key | Required for the AI Design Studio. |
| `NODE_ENV` | `production` | Set by Vercel automatically; required for `secure` cookies. |

## 4. Database

Before the first deploy, run the Drizzle schema push against your Vercel
Postgres database from your local machine:

```bash
DATABASE_URL="<your prod URL>" pnpm --filter @workspace/db run push
```

The API will idempotently seed the six showcase projects on its first cold
start.

## 5. Done

After the first deploy, visit the Vercel-assigned URL. Sign in with the
username and password you configured.

## Notes / Limitations

- Sessions are JWT cookies; there is no server-side session store, so
  invalidating a session means rotating `JWT_SECRET`.
- Generated AI images are stored inline (base64) in the `saved_designs.image_data`
  column. Postgres rows can grow, but this avoids needing object storage.
- The Vercel serverless function has a 60-second `maxDuration` configured for
  the slower Gemini image generation call.
