# FinTrack

A personal finance management app with AI-powered transaction categorization, expense tracking, budget management, and net worth monitoring.

## Features

- **Expense & Income Tracking** — Manual entry or natural language input (e.g. "spent $12 on coffee at Starbucks")
- **AI Categorization** — GPT-4o-mini with 3-layer caching (in-memory → database → LLM)
- **Budget Management** — Weekly, monthly, and yearly budgets with alert thresholds
- **Net Worth Tracking** — Snapshot-based history with asset/liability breakdown
- **Account Management** — Supports checking, savings, credit cards, investments, crypto, loans
- **Financial Insights** — AI-generated spending summaries and actionable recommendations
- **Dashboard** — Net worth card, income/expense summary, savings rate, recent transactions

## Tech Stack

| Layer | Technology |
|---|---|
| Mobile | React Native, Expo, Expo Router, React Query, Zustand |
| API | Fastify, TypeScript, Zod |
| Database | PostgreSQL via Supabase (RLS enabled) |
| AI | OpenAI GPT-4o / GPT-4o-mini |
| Monorepo | Turborepo, pnpm |

## Project Structure

```
fintrack/
├── apps/
│   ├── api/          # Fastify REST API (port 3001)
│   └── mobile/       # Expo React Native app
├── packages/
│   ├── types/        # Shared TypeScript types
│   ├── utils/        # Shared utilities (currency, date, hash)
│   └── validators/   # Shared Zod schemas
└── supabase/
    └── migrations/   # PostgreSQL migrations
```

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 9.15.0+
- Supabase project
- OpenAI API key

### Environment Variables

Create `apps/api/.env`:

```env
PORT=3001
NODE_ENV=development
SUPABASE_URL=your_supabase_url
SUPABASE_PUBLISHABLE_KEY=your_publishable_key
SUPABASE_SECRET_KEY=your_secret_key
SUPABASE_JWT_SECRET=your_jwt_secret
OPENAI_API_KEY=your_openai_api_key
```

Create `apps/mobile/.env`:

```env
EXPO_PUBLIC_API_URL=http://localhost:3001
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
```

### Database Setup

Apply migrations to your Supabase project:

```bash
supabase db push
```

### Install & Run

```bash
# Install dependencies
pnpm install

# Run all apps in development
pnpm dev

# Run individually
pnpm --filter api dev
pnpm --filter mobile dev
```

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/health` | Health check |
| `GET/POST` | `/api/v1/transactions` | List / create transactions |
| `POST` | `/api/v1/transactions/parse` | Parse natural language input |
| `GET/PATCH/DELETE` | `/api/v1/transactions/:id` | Transaction detail |
| `GET/POST` | `/api/v1/accounts` | List / create accounts |
| `GET/POST` | `/api/v1/budgets` | List / create budgets |
| `GET` | `/api/v1/net-worth` | Net worth snapshots |
| `GET` | `/api/v1/dashboard` | Dashboard summary |
| `GET` | `/api/v1/categories` | Categories list |

## Architecture Highlights

**AI Categorization Pipeline**
```
Transaction input → In-memory LRU cache → DB cache → GPT-4o-mini → Store in cache
```

**Atomic Transactions**
Creating a transaction inserts the record and updates the account balance in a single RPC call.

**Security**
- Row-level security (RLS) on all database tables
- JWT authentication via Supabase
- Rate limiting (100 req/min)
- Secure token storage on mobile (Expo Secure Store)
