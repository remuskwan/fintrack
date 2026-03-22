-- ============================================================
-- RPC: Atomically increment/decrement account balance
-- ============================================================
create or replace function public.increment_account_balance(
  p_account_id uuid,
  p_delta      numeric
)
returns void language plpgsql security definer as $$
begin
  update public.accounts
  set current_balance = current_balance + p_delta,
      updated_at = now()
  where id = p_account_id;

  if not found then
    raise exception 'Account not found: %', p_account_id;
  end if;
end;
$$;

-- RPC: Increment a counter (used for cache hit counts)
create or replace function public.increment(x int)
returns int language sql immutable as $$
  select x + 1;
$$;
