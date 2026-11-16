-- =====================================================================
-- App Fit: esquema completo.
-- Pegar TODO este archivo una sola vez en Supabase → SQL Editor → Run.
-- =====================================================================

-- Un "hogar" agrupa a la pareja: los dos ven y editan los perfiles del hogar
create table households (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Nuestro hogar',
  invite_code text not null unique default upper(substr(md5(random()::text), 1, 6)),
  created_at timestamptz not null default now()
);

create table members (
  user_id uuid primary key references auth.users on delete cascade,
  household_id uuid not null references households on delete cascade,
  display_name text not null,
  created_at timestamptz not null default now()
);

create function my_household() returns uuid
language sql stable security definer set search_path = public as
$$ select household_id from members where user_id = auth.uid() $$;

-- Perfil fitness. Edad, altura, objetivo, déficit, equipo, foco, etc. van en "data"
create table profiles (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null default my_household() references households on delete cascade,
  user_id uuid default auth.uid() references auth.users on delete set null,
  name text not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Registro diario: comidas marcadas, evento nocturno, entreno hecho y kilos usados
create table days (
  profile_id uuid not null references profiles on delete cascade,
  date date not null,
  household_id uuid not null default my_household() references households on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (profile_id, date)
);
create index days_household_date on days (household_id, date);

-- Medidas semanales en cm (peso en kg) y rutas de las fotos en Storage
create table measures (
  profile_id uuid not null references profiles on delete cascade,
  date date not null,
  household_id uuid not null default my_household() references households on delete cascade,
  peso numeric(5, 1),
  cintura numeric(5, 1),
  cadera numeric(5, 1),
  espalda numeric(5, 1),
  brazos numeric(5, 1),
  cuadriceps numeric(5, 1),
  piernas numeric(5, 1),
  photos jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  primary key (profile_id, date)
);
create index measures_household_date on measures (household_id, date);

-- ---------------------------------------------------------------------
-- Seguridad (RLS): cada usuario ve y edita solo los datos de su hogar
-- ---------------------------------------------------------------------
alter table households enable row level security;
alter table members enable row level security;
alter table profiles enable row level security;
alter table days enable row level security;
alter table measures enable row level security;

create policy "ver mi hogar" on households for select to authenticated using (id = (select my_household()));
create policy "ver miembros" on members for select to authenticated using (household_id = (select my_household()));
create policy "editar mi nombre" on members for update to authenticated using (user_id = (select auth.uid())) with check (household_id = (select my_household()));
create policy "perfiles" on profiles for all to authenticated using (household_id = (select my_household())) with check (household_id = (select my_household()));
create policy "dias" on days for all to authenticated
  using (household_id = (select my_household()))
  with check (household_id = (select my_household()) and exists (select 1 from profiles p where p.id = profile_id and p.household_id = (select my_household())));
create policy "medidas" on measures for all to authenticated
  using (household_id = (select my_household()))
  with check (household_id = (select my_household()) and exists (select 1 from profiles p where p.id = profile_id and p.household_id = (select my_household())));

-- ---------------------------------------------------------------------
-- Fotos de progreso: bucket privado, carpeta por hogar (<hogar>/<perfil>/archivo.jpg)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', false, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "fotos ver" on storage.objects for select to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select my_household())::text);
create policy "fotos subir" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select my_household())::text);
create policy "fotos borrar" on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select my_household())::text);

-- ---------------------------------------------------------------------
-- Alta de usuario: el primero crea el hogar; el segundo se une con el código
-- ---------------------------------------------------------------------
create function setup_member(p_name text, p_code text default null) returns uuid
language plpgsql security definer set search_path = public as
$$
declare
  hh uuid;
begin
  if auth.uid() is null then
    raise exception 'No hay sesión iniciada';
  end if;

  select household_id into hh from members where user_id = auth.uid();
  if hh is not null then
    return hh;
  end if;

  if coalesce(trim(p_code), '') <> '' then
    select id into hh from households where invite_code = upper(trim(p_code));
    if hh is null then
      raise exception 'El código de invitación no es válido';
    end if;
  else
    if exists (select 1 from households) then
      raise exception 'Ya existe un hogar: pedile el código de invitación a tu pareja';
    end if;
    insert into households default values returning id into hh;
  end if;

  insert into members (user_id, household_id, display_name)
    values (auth.uid(), hh, coalesce(nullif(trim(p_name), ''), 'Yo'));

  return hh;
end;
$$;

revoke execute on function setup_member(text, text) from anon, public;
grant execute on function setup_member(text, text) to authenticated;
revoke execute on function my_household() from anon, public;
grant execute on function my_household() to authenticated;
