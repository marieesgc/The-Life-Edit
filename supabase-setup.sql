-- The Life Edit: Supabase setup
-- Paste this whole file into Supabase > SQL Editor > New query, then press Run.
-- It is safe to run more than once.

-- 1. Who has paid (rows are added by you for testing, and later by the payment webhook)
create table if not exists public.entitlements (
  email text primary key,
  edition text not null default '2027',
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
alter table public.entitlements enable row level security;
drop policy if exists "read own entitlement" on public.entitlements;
create policy "read own entitlement" on public.entitlements
  for select to authenticated
  using (lower(email) = lower(auth.jwt() ->> 'email'));

create or replace function public.is_entitled() returns boolean
language sql security definer set search_path = public stable as $$
  select exists (
    select 1 from public.entitlements e
    where lower(e.email) = lower(auth.jwt() ->> 'email') and e.expires_at > now()
  );
$$;
revoke all on function public.is_entitled() from public;
grant execute on function public.is_entitled() to authenticated;

-- 2. Each person's planner (one row per person)
create table if not exists public.planner (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.planner enable row level security;
drop policy if exists "planner read own" on public.planner;
drop policy if exists "planner insert own" on public.planner;
drop policy if exists "planner update own" on public.planner;
drop policy if exists "planner delete own" on public.planner;
create policy "planner read own" on public.planner for select to authenticated
  using (user_id = auth.uid() and public.is_entitled());
create policy "planner insert own" on public.planner for insert to authenticated
  with check (user_id = auth.uid() and public.is_entitled());
create policy "planner update own" on public.planner for update to authenticated
  using (user_id = auth.uid() and public.is_entitled())
  with check (user_id = auth.uid() and public.is_entitled());
create policy "planner delete own" on public.planner for delete to authenticated
  using (user_id = auth.uid());

-- 3. Private photo storage (each person can only reach their own folder)
insert into storage.buckets (id, name, public)
values ('planner-photos', 'planner-photos', false)
on conflict (id) do nothing;
drop policy if exists "photos read own" on storage.objects;
drop policy if exists "photos insert own" on storage.objects;
drop policy if exists "photos update own" on storage.objects;
drop policy if exists "photos delete own" on storage.objects;
create policy "photos read own" on storage.objects for select to authenticated
  using (bucket_id = 'planner-photos' and (storage.foldername(name))[1] = auth.uid()::text and public.is_entitled());
create policy "photos insert own" on storage.objects for insert to authenticated
  with check (bucket_id = 'planner-photos' and (storage.foldername(name))[1] = auth.uid()::text and public.is_entitled());
create policy "photos update own" on storage.objects for update to authenticated
  using (bucket_id = 'planner-photos' and (storage.foldername(name))[1] = auth.uid()::text and public.is_entitled())
  with check (bucket_id = 'planner-photos' and (storage.foldername(name))[1] = auth.uid()::text and public.is_entitled());
create policy "photos delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'planner-photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- 4. Give YOURSELF access to test (change the email, then run this line):
-- insert into public.entitlements (email, expires_at) values ('you@example.com', '2028-01-01')
--   on conflict (email) do update set expires_at = excluded.expires_at;
