# Deploying Gel Finder

Guide to publishing Gel Finder online. The app is a Next.js site backed by Supabase PostgreSQL — you already have most of this working locally.

## What you need

- A working local setup (`npm run dev` loads gels)
- A [Supabase](https://supabase.com) project with `Brand` and `EnergyGel` tables seeded
- A [GitHub](https://github.com) account
- A [Vercel](https://vercel.com) account (recommended host)

---

## Step 1: Pre-flight checklist

Before deploying, confirm everything works locally:

```bash
cd gel-finder
npm run build
```

Also verify in the [Supabase Dashboard](https://supabase.com/dashboard):

- [ ] Project status is **Active** (free projects pause after inactivity)
- [ ] `Brand` and `EnergyGel` tables exist and contain your gel data
- [ ] You have your database password saved

---

## Step 2: Push the code to GitHub

Create a dedicated repo for the app (recommended):

```bash
cd gel-finder
git init
git add .
git commit -m "Initial Gel Finder app"
```

On GitHub: **New repository** → name it `gel-finder` → do not add a README (one already exists in the project).

```bash
git remote add origin https://github.com/YOUR_USERNAME/gel-finder.git
git branch -M main
git push -u origin main
```

> **Important:** `.env` is gitignored. Never commit database credentials.

If you deploy from the parent `brand_name_scaper` repo instead, set the **Root Directory** to `gel-finder` in Vercel (Step 3).

---

## Step 3: Deploy to Vercel

[Vercel](https://vercel.com) is the simplest host for Next.js and has a generous free tier.

1. Sign in to Vercel with GitHub
2. **Add New Project** → import your `gel-finder` repo
3. Confirm **Framework Preset** is **Next.js**
4. If using the parent monorepo, set **Root Directory** to `gel-finder`
5. Add environment variables (copy from your local `.env`):

| Variable | Value |
|----------|-------|
| `DATABASE_URL` | Transaction pooler URL, port **6543**, ending with `?pgbouncer=true` |
| `DIRECT_URL` | Direct connection URL, port **5432** |

Get both strings from **Supabase → Project Settings → Database → Connection string (URI)**. See [README.md](./README.md#2c-copy-your-connection-strings) for details.

6. Click **Deploy**

Vercel runs `npm run build` (which includes `prisma generate`) and assigns a URL like `gel-finder.vercel.app`.

---

## Step 4: Verify the live site

After deploy, check:

- [ ] Homepage redirects to `/gels`
- [ ] Gels load (not an empty list)
- [ ] Filters and search work
- [ ] `/api/stats` returns JSON with your gel counts

If the page loads but shows no gels, the most common cause is a missing or incorrect `DATABASE_URL` in Vercel → **Project Settings → Environment Variables**.

---

## Step 5: Custom domain (optional)

In Vercel: **Project Settings → Domains** → add your domain (e.g. `gelfinder.com`).

At your domain registrar, add the DNS records Vercel provides. SSL is provisioned automatically.

---

## Step 6: Updating after launch

### Update gel data

Your production site reads from Supabase. When you update `energy_gels.csv`, re-import from your machine:

```bash
cd gel-finder
npm run import:csv -- ../energy_gels.csv
```

No redeploy needed — the live site picks up the new data immediately.

### Update app code

Push to GitHub; Vercel redeploys automatically on every push to `main`:

```bash
git add .
git commit -m "Describe your change"
git push
```

---

## Production notes

### Supabase free tier pausing

Free Supabase projects pause after ~1 week of inactivity. The first visitor after a pause may see a slow load while the database wakes up. Keep the project active or upgrade if this becomes an issue.

### Connection strings

| Variable | Port | Used for |
|----------|------|----------|
| `DATABASE_URL` | 6543 (pooler) | App runtime — API routes at `/api/gels`, etc. |
| `DIRECT_URL` | 5432 (direct) | Local `db:push`, `seed`, and `import:csv` |

In production on Vercel, the app only needs `DATABASE_URL` at runtime. Set both variables anyway for consistency and future migrations.

### Password encoding

If your database password contains special characters (`@`, `#`, `%`, etc.), [URL-encode](https://developer.mozilla.org/en-US/docs/Glossary/Percent-encoding) them in connection strings (e.g. `@` → `%40`).

---

## Troubleshooting

| Symptom | Likely cause | Fix |
|---------|--------------|-----|
| Page loads, no gels | Wrong/missing `DATABASE_URL` on Vercel | Add env vars; redeploy |
| `password authentication failed` | Wrong or unencoded password | Reset in Supabase; URL-encode special chars |
| `prepared statement already exists` | Pooler used without pgbouncer flag | Add `?pgbouncer=true` to `DATABASE_URL` |
| Build fails on Vercel | Missing env vars during build | Add `DATABASE_URL` and `DIRECT_URL` |
| Slow first load | Supabase project was paused | Wait for wake-up; consider upgrading |

---

## Alternative hosts

| Host | Notes |
|------|-------|
| **Vercel** | Best fit for Next.js; recommended |
| **Netlify** | Works with Next.js runtime support |
| **Railway / Render** | Good if you want to host app and database together later |

Since the database is already on Supabase, **Vercel + Supabase** is the path of least resistance.

---

## Quick reference

```bash
# Local production build test
npm run build

# Seed / re-import data to Supabase
npm run import:csv -- ../energy_gels.csv

# Push schema changes to Supabase
npm run db:push
```

For Google AdSense setup after launch, see [ads.md](./ads.md).
