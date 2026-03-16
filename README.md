# ⚡ CF Stack

> Cloudflare-first monorepo starter. Zero surprise bills. Clone, rename, ship.

## Stack

| Layer | Tool | Free Tier |
|---|---|---|
| **Frontend** | Vite + React + Tailwind | Cloudflare Pages — unlimited |
| **API** | Hono on Cloudflare Workers | 100k req/day |
| **Database** | Cloudflare D1 (SQLite) | 5GB, 25M reads/day |
| **File Storage** | Cloudflare R2 | 10GB, 1M ops/month, zero egress |
| **Auth** | Clerk | 10k MAU |
| **Email** | Resend | 3k emails/month |
| **AI** | OpenRouter (set a $10/mo hard cap) | Free models available |
| **Payments** | Stripe | Pay per transaction |

## Structure

```
cf-stack/
├── apps/
│   ├── web/          ← Vite + React frontend (Cloudflare Pages)
│   └── api/          ← Hono API Worker (D1 + R2 + AI + Email)
├── packages/
│   ├── db/           ← Drizzle ORM schema + D1 migrations
│   ├── ai/           ← OpenRouter client wrapper
│   └── email/        ← Resend email client + templates
└── workers/
    └── image-upload/ ← Standalone R2 image upload worker
```

## Quick Start

### 1. Clone and install
```bash
git clone https://github.com/YOUR_USERNAME/cf-stack.git my-app
cd my-app
npm install
```

### 2. Set up Cloudflare resources
```bash
# Log in to Cloudflare
npx wrangler login

# Create D1 database — copy the database_id into apps/api/wrangler.toml
npx wrangler d1 create cf-stack-db

# Create R2 bucket
npx wrangler r2 bucket create cf-stack-images

# Run initial DB migration
cd packages/db
npm run migrate:local
```

### 3. Set API secrets
```bash
cd apps/api
npx wrangler secret put CLERK_SECRET_KEY
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put OPENROUTER_API_KEY

cd ../workers/image-upload
npx wrangler secret put UPLOAD_SECRET
```

### 4. Configure frontend
Copy `.env.example` to `apps/web/.env` and fill in your values:
```bash
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...   # from clerk.com
VITE_API_URL=https://cf-stack-api.YOUR_SUBDOMAIN.workers.dev
```

### 5. Run locally
```bash
npm run dev:web    # http://localhost:5173
npm run dev:api    # http://localhost:8787
```

### 6. Deploy
```bash
cd apps/api && npx wrangler deploy
cd workers/image-upload && npx wrangler deploy
# Frontend: connect repo to Cloudflare Pages → build command: npm run build, output: dist
```

## GitHub Actions (CI/CD)

Add these secrets to your repo (Settings → Secrets):
- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

Workers deploy automatically on push to `main`.

## AI — Important: Set a Spending Cap

1. Sign up at [openrouter.ai](https://openrouter.ai)
2. Go to **Settings → Limits → Monthly Budget** → set `$10`
3. This is a **hard cap** — it stops when hit. No surprise bills.

## Customising for a New Project

1. Find + replace `cf-stack` with your project name everywhere
2. Update `wrangler.toml` names in `apps/api` and `workers/image-upload`
3. Update Clerk domain in Clerk dashboard
4. Update `from` email address in `packages/email/src/index.ts`
5. Update `HTTP-Referer` in `packages/ai/src/index.ts`

## API Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/api/ai/chat` | Chat with AI (OpenRouter) |
| POST | `/api/upload` | Upload file to R2 |
| GET | `/api/users` | List users (D1) |
| POST | `/api/users` | Create user (D1) |
| POST | `/api/email/send` | Send email (Resend) |
