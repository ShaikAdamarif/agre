# Golden Web Solutions — Client Portal

Professional admin + client portal with PDF stamping, built with Next.js 14 (App Router), Neon Postgres, and Tailwind CSS. Deploys to Vercel.

## Features

**Public**
- Shining golden/white themed landing page with sparkles, floating bubbles, glowing borders.

**Admin** (login: `goldenwebsolutionsindia@gmail.com` / `1018na29@NNAA`)
- Approve / reject pending client registrations
- **Cancellation Agreement** — upload PDF → red diagonal stamp "AGREEMENT HAS BEEN CANCELLED" → select client → sends to that client
- **Re-Agreement** — upload PDF → green stamp "RE-AGREEMENT" → select client
- **Successful Payment** — enter amount + upload PDF → circular red stamp "PAYMENT SUCCESSFUL ₹{amount}" → select client
- Client list

**Client**
- Register (waits for admin approval before login allowed)
- Login (blocked until approved)
- View received Payment Success PDFs
- View received Cancellation PDFs
- Sign Service Agreement → opens https://clint-service-aggrement-gws.netlify.app/
- Change password (admin has no reset)

## Setup

### 1. Create a Neon database
1. Go to https://neon.tech, create a free project.
2. Copy the connection string (looks like `postgres://...neon.tech/neondb?sslmode=require`).

### 2. Configure env
```bash
cp .env.example .env.local
# edit .env.local — set DATABASE_URL and JWT_SECRET
```

Generate a JWT secret:
```bash
openssl rand -base64 48
```

### 3. Install & initialize DB
```bash
npm install
npm run dev
```

Then open http://localhost:3000/api/admin/init-db once (in your browser) — it creates the tables.
(Or run the SQL in `src/lib/schema.sql` directly in the Neon SQL editor.)

### 4. Deploy to Vercel
```bash
# push to GitHub, then on vercel.com:
# - Import the repo
# - Add env vars: DATABASE_URL, JWT_SECRET
# - Deploy
```

After deploy, visit `/api/admin/init-db` once to create tables in production.

## Notes
- PDFs are stored as `bytea` inside Postgres — no S3 / Blob storage needed.
- Max upload size: 25 MB per PDF.
- Admin credentials are env-driven; change them in `.env.local` if needed.
