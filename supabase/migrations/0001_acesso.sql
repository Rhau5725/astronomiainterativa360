-- Base do controle de acesso. As demais tabelas entram nas migrações da Etapa 2.
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  price_cents integer not null check (price_cents >= 0),
  created_at timestamptz not null default now()
);

create table public.entitlements (
  id uuid primary key default gen_random_uuid(),
  -- e-mail da compra: a autorização pode existir antes de a conta ser criada
  email text not null check (email = lower(trim(email)) and position('@' in email) > 1),
  product_id uuid not null references public.products (id) on delete restrict,
  status text not null default 'active' check (status in ('active', 'revoked')),
  source text not null default 'manual' check (source in ('manual', 'checkout')),
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  unique (email, product_id),
  check ((status = 'revoked') = (revoked_at is not null))
);

insert into public.products (slug, name, price_cents)
values ('astronomia-360', 'Astronomia Interativa 360°', 3700);

-- Só devolve o e-mail se ele tiver sido confirmado pelo dono.
create function public.current_confirmed_email()
returns text language sql stable security definer set search_path = '' as $$
  select lower(u.email) from auth.users u
  where u.id = auth.uid() and u.email_confirmed_at is not null
$$;

create function public.has_active_access()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.entitlements e
    join public.products p on p.id = e.product_id
    where p.slug = 'astronomia-360'
      and e.status = 'active'
      and e.email = public.current_confirmed_email()
  )
$$;

alter table public.products enable row level security;
alter table public.entitlements enable row level security;

-- Clientes apenas leem. Escrita somente pelo backend (service_role) ou pelo SQL Editor.
revoke all on public.products, public.entitlements from anon, authenticated;
grant select on public.products, public.entitlements to authenticated;

create policy "produtos visiveis a usuarios logados" on public.products
  for select to authenticated using (true);
create policy "usuario le a propria autorizacao" on public.entitlements
  for select to authenticated using (email = public.current_confirmed_email());

revoke execute on function public.current_confirmed_email(), public.has_active_access() from public, anon;
grant execute on function public.current_confirmed_email(), public.has_active_access() to authenticated;
