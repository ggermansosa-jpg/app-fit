-- Alimentos buscados y usados (para tenerlos a mano como "Recientes"). Valores cada 100 g.
create table if not exists foods (
  id text not null,
  household_id uuid not null default my_household() references households on delete cascade,
  name text not null,
  brand text,
  source text not null default 'mio',
  k numeric(6, 1) not null,
  p numeric(5, 1) not null,
  c numeric(5, 1) not null,
  f numeric(5, 1) not null,
  last_g numeric(6, 1),
  uses int not null default 1,
  last_used timestamptz not null default now(),
  primary key (household_id, id)
);

alter table foods enable row level security;
drop policy if exists "alimentos" on foods;
create policy "alimentos" on foods for all to authenticated
  using (household_id = (select my_household())) with check (household_id = (select my_household()));
