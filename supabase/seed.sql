-- Dev seed data — only runs in local/dev environment
-- Creates a test user with sample accounts and transactions

-- Note: auth.users inserts require the Supabase auth schema.
-- Run this via: supabase db reset (which runs seed.sql after migrations)

-- Sample accounts for manual testing (user_id must match a real auth.users row)
-- Uncomment and replace <YOUR_USER_ID> after creating your first user via the app.

/*
insert into public.accounts (user_id, name, type, institution, currency, current_balance, is_asset) values
  ('<YOUR_USER_ID>', 'Chase Checking',      'checking',    'Chase Bank',  'USD', 4250.00,  true),
  ('<YOUR_USER_ID>', 'Chase Savings',       'savings',     'Chase Bank',  'USD', 12000.00, true),
  ('<YOUR_USER_ID>', 'Fidelity Brokerage',  'investment',  'Fidelity',    'USD', 45000.00, true),
  ('<YOUR_USER_ID>', 'Amex Platinum',       'credit_card', 'Amex',        'USD', -2340.00, false),
  ('<YOUR_USER_ID>', 'Cash Wallet',         'cash',        null,          'USD', 80.00,    true);
*/
