-- MsuKocPlus Supabase PostgreSQL Şeması
-- Bu SQL kodunu Supabase Dashboard > SQL Editor kısmında çalıştırın.

create table if not exists public.msu_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  profile jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.msu_profiles enable row level security;

drop policy if exists "Users can view own profile" on public.msu_profiles;
create policy "Users can view own profile"
  on public.msu_profiles
  for select
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.msu_profiles;
create policy "Users can insert own profile"
  on public.msu_profiles
  for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.msu_profiles;
create policy "Users can update own profile"
  on public.msu_profiles
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Users can delete own profile" on public.msu_profiles;
create policy "Users can delete own profile"
  on public.msu_profiles
  for delete
  using (auth.uid() = id);

-- Güvenlik: İstemci tarafından abonelik/paket manipülasyonunu engeller.
-- Yalnızca sunucu (service_role / ödeme webhook'u) ücretli paket tanımlayabilir.
create or replace function public.guard_msu_profile_subscription()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.role() = 'service_role' then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if (new.profile->'subscription') is not null then
      new.profile := jsonb_set(
        new.profile,
        '{subscription}',
        jsonb_build_object(
          'planId', 'starter',
          'billingCycle', 'monthly',
          'activatedAt', to_char(now(), 'YYYY-MM-DD'),
          'pricePaid', 0
        ),
        true
      );
    end if;
    return new;
  end if;

  if tg_op = 'UPDATE' then
    new.profile := jsonb_set(
      new.profile,
      '{subscription}',
      coalesce(old.profile->'subscription', 'null'::jsonb),
      true
    );
    return new;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_guard_msu_profile_subscription on public.msu_profiles;
create trigger trg_guard_msu_profile_subscription
  before insert or update on public.msu_profiles
  for each row
  execute function public.guard_msu_profile_subscription();
