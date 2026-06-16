# Gel Finder

A premium energy gel discovery platform for runners. Browse, filter, and compare gels by brand, flavour, nutrition, and fueling preferences.

Inspired by editorial outdoor brands — minimalist, modern, and built for endurance athletes.

## Tech Stack

- **Next.js 15** (App Router)
- **TypeScript**
- **Tailwind CSS** + shadcn/ui-style components
- **Lucide Icons**
- **PostgreSQL** via **Supabase**
- **Prisma ORM**
- **TanStack Query** (React Query)
- **Zod** validation

## Prerequisites

- Node.js 20.19+ (or 22.12+)
- A [Supabase](https://supabase.com) account and project (free tier is fine)

Gel Finder only uses Supabase as a **PostgreSQL database**. You do not need to configure Auth, Storage, Edge Functions, or Row Level Security for this app.

## Setup

### 1. Install dependencies

```bash
cd gel-finder
npm install
```

### 2. Set up Supabase

If you already created a project but haven't connected an app yet, follow these steps.

#### 2a. Open your project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard)
2. Click your project (e.g. `gel-finder` or whatever you named it)
3. Wait until the project status shows **Active** (first-time provisioning can take a minute)

#### 2b. Get (or reset) your database password

Prisma needs your Postgres password to connect.

1. In the left sidebar, click **Project Settings** (gear icon at the bottom)
2. Open **Database**
3. Scroll to **Database password**
   - If you saved the password when creating the project, use that
   - If you don't have it, click **Reset database password**, copy the new password, and store it somewhere safe (you'll need it for both connection strings)

#### 2c. Copy your connection strings

Still on **Project Settings → Database**, scroll to **Connection string**.

1. Set **Type** to **URI**
2. You need **two** different URLs — one pooled, one direct:

**For `DATABASE_URL` (app runtime — use the pooler):**

1. Set **Method** to **Transaction pooler** (port `6543`)
2. Copy the URI — it looks like:

   ```
   postgresql://postgres.[project-ref]:[YOUR-PASSWORD]@aws-0-us-east-1.pooler.supabase.com:6543/postgres
   ```

3. Append `?pgbouncer=true` to the end if it isn't already there

**For `DIRECT_URL` (migrations & seed — direct connection):**

1. Set **Method** to **Direct connection** (port `5432`)
2. Copy the URI — it looks like:

   ```
   postgresql://postgres.[project-ref]:[YOUR-PASSWORD]@aws-0-us-east-1.pooler.supabase.com:5432/postgres
   ```

> **Tip:** Replace `[YOUR-PASSWORD]` in both strings with your actual database password. If the password contains special characters (`@`, `#`, `%`, etc.), [URL-encode](https://developer.mozilla.org/en-US/docs/Glossary/Percent-encoding) them (e.g. `@` → `%40`).

#### 2d. Create your `.env` file

From the `gel-finder` directory:

```bash
cp .env.example .env
```

Open `.env` and paste your two connection strings:

```env
DATABASE_URL="postgresql://postgres.abcdefgh:your-password@aws-0-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.abcdefgh:your-password@aws-0-us-east-1.pooler.supabase.com:5432/postgres"
```

| Variable | Used by | Why |
|----------|---------|-----|
| `DATABASE_URL` | Next.js app (`/api/gels`, etc.) | Pooled connection — handles many concurrent requests efficiently |
| `DIRECT_URL` | `db:push`, `db:migrate`, `seed` | Direct connection — required for schema changes and bulk imports |

#### 2e. Verify the connection (optional)

Test that Prisma can reach your database:

```bash
npx prisma db pull
```

If this runs without error (even if it says "no models found"), your `DIRECT_URL` is working. A connection error usually means a wrong password, missing URL encoding, or a typo in the host/port.

#### Supabase checklist

Before moving on, confirm:

- [ ] Project status is **Active** in the dashboard
- [ ] You have your **database password** saved
- [ ] `.env` exists with both `DATABASE_URL` and `DIRECT_URL`
- [ ] `DATABASE_URL` uses port **6543** and ends with `?pgbouncer=true`
- [ ] `DIRECT_URL` uses port **5432**

#### Troubleshooting

| Error | Likely cause | Fix |
|-------|--------------|-----|
| `Can't reach database server` | Wrong host, project paused, or network issue | Confirm project is active; check host matches your region in the dashboard |
| `password authentication failed` | Wrong or unencoded password | Reset password in Supabase; URL-encode special characters |
| `prepared statement already exists` | Pooler used without pgbouncer flag | Add `?pgbouncer=true` to `DATABASE_URL` |
| `db:push` hangs or fails | Using pooled URL for migrations | Ensure `DIRECT_URL` is set and uses port **5432** |
| Connection works locally but not on Vercel | Env vars not set in deployment | Add both `DATABASE_URL` and `DIRECT_URL` to your hosting provider's environment settings |

### 3. Push schema to database

This creates the `Brand` and `EnergyGel` tables in your Supabase Postgres database.

```bash
npm run db:push
```

You should see output like `Your database is now in sync with your Prisma schema`.

To confirm in Supabase: open **Table Editor** in the left sidebar — you should see empty `Brand` and `EnergyGel` tables.

Or run migrations (alternative, for teams using migration files):

```bash
npm run db:migrate
```

### 4. Seed from CSV

The seed script reads `../energy_gels.csv` from the parent scraper project:

```bash
npm run seed
```

This will:

- Clean and deduplicate CSV rows
- Convert booleans (`yes`/`no`/`unknown` → `true`/`false`)
- Parse prices into numbers
- Create `Brand` and `EnergyGel` records in PostgreSQL

You should see something like `Seeded 241 gels and 42 brands.` Refresh **Table Editor** in Supabase to see the rows.

### 5. Start development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to `/gels`.

If the page loads but shows no gels, check the terminal for API errors — almost always a missing or incorrect `DATABASE_URL` in `.env`.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Generate Prisma client and build for production |
| `npm run seed` | Import CSV data into PostgreSQL |
| `npm run import:csv` | Direct CSV import (same logic as seed) |
| `npm run sync:products` | Future scraper sync entry point |
| `npm run db:push` | Push Prisma schema to database |
| `npm run db:migrate` | Run Prisma migrations |

## API Routes

### `GET /api/gels`

Server-side filtered, paginated gel listing.

**Query parameters:**

| Param | Type | Description |
|-------|------|-------------|
| `brand` | string[] | Filter by brand (repeat or comma-separated) |
| `flavour` | string[] | Filter by flavour |
| `country` | string[] | Filter by country of origin |
| `caffeinated` | boolean | Caffeinated filter |
| `hydrogel` | boolean | Hydrogel filter |
| `minPrice` | number | Minimum price per gel |
| `maxPrice` | number | Maximum price per gel |
| `search` | string | Search brand, gel name, or flavour |
| `sort` | string | `priceAsc`, `priceDesc`, `brandAsc`, `brandDesc` |
| `page` | number | Page number (default: 1) |
| `limit` | number | Results per page (default: 24, max: 100) |

**Example:**

```
/api/gels?brand=Maurten&hydrogel=true&sort=priceAsc&page=1
```

### `GET /api/stats`

Returns aggregate statistics:

```json
{
  "totalGels": 286,
  "totalBrands": 42,
  "averagePrice": 3.45,
  "caffeinatedPercentage": 18.5,
  "hydrogelPercentage": 4.2
}
```

### `GET /api/filters`

Returns distinct filter options and price range for the UI.

## Project Structure

```
gel-finder/
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts            # Seed entry point
├── scripts/
│   ├── import-csv.ts      # CSV cleaning + import logic
│   └── sync-products.ts   # Future automated scraper sync
├── src/
│   ├── app/
│   │   ├── api/           # API routes
│   │   ├── gels/          # Main discovery page
│   │   └── layout.tsx
│   ├── components/        # UI components
│   ├── hooks/             # React Query hooks
│   ├── lib/               # Prisma, validators, query builders
│   └── types/
└── README.md
```

## Future Scraper Integration

The architecture supports automated product ingestion without frontend changes:

1. Scraper writes updated CSV or structured export
2. Run `npm run sync:products` (or `npm run import:csv path/to/export.csv`)
3. Data flows into PostgreSQL via Prisma
4. Frontend reads from `/api/gels` — no changes required

Extend `scripts/sync-products.ts` to accept JSON payloads, incremental upserts, or webhook triggers as your pipeline evolves.

## URL Persistence

All filters are stored in query parameters for shareable URLs:

```
/gels?brand=Maurten&brand=GU+Energy&hydrogel=true&sort=priceAsc
```

## License

MIT
