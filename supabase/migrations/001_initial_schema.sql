-- ============================================================
-- FinTrack Initial Schema
-- ============================================================

-- Utility: auto-update updated_at on every row change
create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================
-- USER PREFERENCES
-- ============================================================
create table public.user_preferences (
  user_id                uuid primary key references auth.users(id) on delete cascade,
  default_currency       text        not null default 'USD',
  date_format            text        not null default 'MMM D, YYYY',
  fiscal_month_start     int         not null default 1 check (fiscal_month_start between 1 and 28),
  theme                  text        not null default 'system' check (theme in ('light', 'dark', 'system')),
  notification_settings  jsonb       not null default '{"budgetAlerts":true,"budgetAlertThreshold":80,"weeklyReport":false,"recurringReminders":true}',
  onboarding_completed   boolean     not null default false,
  updated_at             timestamptz not null default now()
);

create trigger user_preferences_updated_at
  before update on public.user_preferences
  for each row execute function public.handle_updated_at();

alter table public.user_preferences enable row level security;

create policy "Users access own preferences"
  on public.user_preferences for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Create default preferences on user signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.user_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- ACCOUNTS
-- ============================================================
create table public.accounts (
  id               uuid        primary key default gen_random_uuid(),
  user_id          uuid        not null references auth.users(id) on delete cascade,
  name             text        not null,
  type             text        not null check (type in (
                     'checking', 'savings', 'credit_card',
                     'investment', 'cash', 'crypto', 'loan', 'other'
                   )),
  institution      text,
  currency         text        not null default 'USD',
  current_balance  numeric(15,2) not null default 0,
  is_asset         boolean     not null default true,
  is_manual        boolean     not null default true,
  plaid_account_id text,
  plaid_item_id    text,
  color            text,
  icon             text,
  is_archived      boolean     not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  deleted_at       timestamptz
);

create index idx_accounts_user on public.accounts(user_id)
  where deleted_at is null;

create trigger accounts_updated_at
  before update on public.accounts
  for each row execute function public.handle_updated_at();

alter table public.accounts enable row level security;

create policy "Users access own accounts"
  on public.accounts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================
-- CATEGORIES
-- ============================================================
create table public.categories (
  id         uuid        primary key default gen_random_uuid(),
  user_id    uuid        references auth.users(id) on delete cascade, -- null = system
  name       text        not null,
  type       text        not null check (type in ('expense', 'income', 'both')),
  icon       text,
  color      text,
  parent_id  uuid        references public.categories(id),
  is_system  boolean     not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger categories_updated_at
  before update on public.categories
  for each row execute function public.handle_updated_at();

alter table public.categories enable row level security;

create policy "Users see own and system categories"
  on public.categories for select
  using (user_id = auth.uid() or is_system = true);

create policy "Users manage own categories"
  on public.categories for insert update delete
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- ============================================================
-- SYSTEM DEFAULT CATEGORIES
-- ============================================================
insert into public.categories (id, name, type, icon, color, is_system) values
  -- Expenses
  (gen_random_uuid(), 'Food & Dining',      'expense', 'utensils',        '#FF6B6B', true),
  (gen_random_uuid(), 'Groceries',          'expense', 'shopping-cart',   '#FF8E53', true),
  (gen_random_uuid(), 'Transportation',     'expense', 'car',             '#FFC300', true),
  (gen_random_uuid(), 'Housing',            'expense', 'home',            '#2ECC71', true),
  (gen_random_uuid(), 'Utilities',          'expense', 'zap',             '#1ABC9C', true),
  (gen_random_uuid(), 'Entertainment',      'expense', 'film',            '#9B59B6', true),
  (gen_random_uuid(), 'Shopping',           'expense', 'bag',             '#E91E63', true),
  (gen_random_uuid(), 'Healthcare',         'expense', 'heart',           '#F44336', true),
  (gen_random_uuid(), 'Education',          'expense', 'book',            '#2196F3', true),
  (gen_random_uuid(), 'Travel',             'expense', 'plane',           '#00BCD4', true),
  (gen_random_uuid(), 'Subscriptions',      'expense', 'repeat',          '#607D8B', true),
  (gen_random_uuid(), 'Personal Care',      'expense', 'scissors',        '#FF9800', true),
  (gen_random_uuid(), 'Fitness',            'expense', 'activity',        '#4CAF50', true),
  (gen_random_uuid(), 'Gifts & Donations',  'expense', 'gift',            '#E91E63', true),
  (gen_random_uuid(), 'Taxes',              'expense', 'file-text',       '#795548', true),
  (gen_random_uuid(), 'Insurance',          'expense', 'shield',          '#9E9E9E', true),
  (gen_random_uuid(), 'Other Expenses',     'expense', 'more-horizontal', '#78909C', true),
  -- Income
  (gen_random_uuid(), 'Salary',             'income',  'briefcase',       '#27AE60', true),
  (gen_random_uuid(), 'Freelance',          'income',  'code',            '#2980B9', true),
  (gen_random_uuid(), 'Investment Returns', 'income',  'trending-up',     '#8E44AD', true),
  (gen_random_uuid(), 'Rental Income',      'income',  'key',             '#F39C12', true),
  (gen_random_uuid(), 'Gifts Received',     'income',  'gift',            '#E74C3C', true),
  (gen_random_uuid(), 'Other Income',       'income',  'plus-circle',     '#16A085', true);

-- ============================================================
-- RECURRING RULES
-- ============================================================
create table public.recurring_rules (
  id              uuid        primary key default gen_random_uuid(),
  user_id         uuid        not null references auth.users(id) on delete cascade,
  category_id     uuid        references public.categories(id),
  account_id      uuid        not null references public.accounts(id),
  description     text        not null,
  amount          numeric(15,2) not null,
  type            text        not null check (type in ('expense', 'income')),
  frequency       text        not null check (frequency in (
                    'daily', 'weekly', 'biweekly', 'monthly', 'quarterly', 'yearly'
                  )),
  next_due_date   date        not null,
  end_date        date,
  is_active       boolean     not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create trigger recurring_rules_updated_at
  before update on public.recurring_rules
  for each row execute function public.handle_updated_at();

alter table public.recurring_rules enable row level security;

create policy "Users access own recurring rules"
  on public.recurring_rules for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================
-- TRANSACTIONS
-- ============================================================
create table public.transactions (
  id                      uuid        primary key default gen_random_uuid(),
  user_id                 uuid        not null references auth.users(id) on delete cascade,
  account_id              uuid        not null references public.accounts(id),
  category_id             uuid        references public.categories(id),
  amount                  numeric(15,2) not null check (amount <> 0),
  currency                text        not null default 'USD',
  description             text        not null,
  notes                   text,
  date                    date        not null,
  type                    text        not null check (type in ('expense', 'income', 'transfer')),
  transfer_pair_id        uuid,
  merchant                text,
  is_recurring            boolean     not null default false,
  recurring_rule_id       uuid        references public.recurring_rules(id),
  plaid_transaction_id    text,
  categorization_source   text        check (categorization_source in ('manual', 'llm', 'rule', 'plaid')),
  attachments             jsonb       not null default '[]',
  tags                    text[]      not null default '{}',
  is_reviewed             boolean     not null default false,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now(),
  deleted_at              timestamptz
);

create index idx_transactions_user_date    on public.transactions(user_id, date desc) where deleted_at is null;
create index idx_transactions_account      on public.transactions(account_id) where deleted_at is null;
create index idx_transactions_category     on public.transactions(category_id) where deleted_at is null;
create index idx_transactions_plaid        on public.transactions(plaid_transaction_id)
  where plaid_transaction_id is not null;

create trigger transactions_updated_at
  before update on public.transactions
  for each row execute function public.handle_updated_at();

alter table public.transactions enable row level security;

create policy "Users access own transactions"
  on public.transactions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================
-- BUDGETS
-- ============================================================
create table public.budgets (
  id               uuid        primary key default gen_random_uuid(),
  user_id          uuid        not null references auth.users(id) on delete cascade,
  category_id      uuid        references public.categories(id),
  name             text        not null,
  amount           numeric(15,2) not null check (amount > 0),
  period           text        not null check (period in ('weekly', 'monthly', 'yearly')),
  start_date       date        not null,
  end_date         date,
  rollover         boolean     not null default false,
  alert_threshold  numeric(5,2) not null default 80 check (alert_threshold between 0 and 100),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create trigger budgets_updated_at
  before update on public.budgets
  for each row execute function public.handle_updated_at();

alter table public.budgets enable row level security;

create policy "Users access own budgets"
  on public.budgets for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================
-- NET WORTH SNAPSHOTS
-- ============================================================
create table public.net_worth_snapshots (
  id                 uuid        primary key default gen_random_uuid(),
  user_id            uuid        not null references auth.users(id) on delete cascade,
  snapshot_date      date        not null,
  total_assets       numeric(15,2) not null,
  total_liabilities  numeric(15,2) not null,
  net_worth          numeric(15,2) not null,
  account_breakdown  jsonb       not null default '{}',
  created_at         timestamptz not null default now(),
  unique (user_id, snapshot_date)
);

create index idx_net_worth_snapshots_user_date
  on public.net_worth_snapshots(user_id, snapshot_date desc);

alter table public.net_worth_snapshots enable row level security;

create policy "Users access own net worth snapshots"
  on public.net_worth_snapshots for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================
-- INVESTMENT HOLDINGS
-- ============================================================
create table public.investment_holdings (
  id              uuid        primary key default gen_random_uuid(),
  user_id         uuid        not null references auth.users(id) on delete cascade,
  account_id      uuid        not null references public.accounts(id),
  symbol          text        not null,
  name            text,
  quantity        numeric(20,8) not null check (quantity > 0),
  cost_basis      numeric(15,2),
  current_price   numeric(15,6),
  current_value   numeric(15,2),
  asset_class     text        check (asset_class in (
                    'stock', 'etf', 'mutual_fund', 'bond',
                    'crypto', 'real_estate', 'other'
                  )),
  last_synced_at  timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create trigger investment_holdings_updated_at
  before update on public.investment_holdings
  for each row execute function public.handle_updated_at();

alter table public.investment_holdings enable row level security;

create policy "Users access own investment holdings"
  on public.investment_holdings for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================
-- CATEGORIZATION CACHE (shared, no PII)
-- ============================================================
create table public.categorization_cache (
  id           uuid        primary key default gen_random_uuid(),
  input_hash   text        not null unique,
  category_id  uuid        references public.categories(id),
  confidence   numeric(3,2) check (confidence between 0 and 1),
  model_used   text,
  hit_count    int         not null default 1,
  last_used_at timestamptz not null default now(),
  created_at   timestamptz not null default now()
);

create index idx_categorization_cache_hash on public.categorization_cache(input_hash);

-- No RLS — this table is user-agnostic (only hashed merchant strings, no PII)
-- Access controlled via service_role key in the API

-- ============================================================
-- PLAID ITEMS (Phase 2 — table created now, populated later)
-- ============================================================
create table public.plaid_items (
  id                uuid        primary key default gen_random_uuid(),
  user_id           uuid        not null references auth.users(id) on delete cascade,
  plaid_item_id     text        not null unique,
  access_token      text        not null, -- AES-256 encrypted at rest
  institution_id    text,
  institution_name  text,
  status            text        not null default 'active' check (status in (
                      'active', 'error', 'pending_expiration', 'revoked'
                    )),
  error_code        text,
  last_synced_at    timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create trigger plaid_items_updated_at
  before update on public.plaid_items
  for each row execute function public.handle_updated_at();

alter table public.plaid_items enable row level security;

create policy "Users access own plaid items"
  on public.plaid_items for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
