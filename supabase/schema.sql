-- ═══════════════════════════════════════════════════════════════════════
--  Portfolio Charbel Oke — schéma Supabase
--  À exécuter une fois dans Supabase › SQL Editor (ré-exécutable sans risque).
--
--  Principe de sécurité : tout le monde peut LIRE le contenu publié et
--  ENVOYER un message ; seuls les comptes listés dans public.admins peuvent
--  écrire. La clé « anon » utilisée par le site peut donc être publique.
-- ═══════════════════════════════════════════════════════════════════════

-- ─── 1. Administrateurs ────────────────────────────────────────────────
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

drop policy if exists "admins: lecture de soi" on public.admins;
create policy "admins: lecture de soi" on public.admins
  for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ─── 2. Projets ────────────────────────────────────────────────────────
create table if not exists public.projects (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title       text not null check (char_length(title) between 1 and 160),
  category    text not null default 'web' check (category in ('web', 'mobile', 'design', 'graphic', 'iot')),
  year        text not null default '',
  client      text not null default '',
  kind        jsonb not null default '{}'::jsonb,   -- { fr, en }
  role        jsonb not null default '{}'::jsonb,   -- { fr, en }
  summary     jsonb not null default '{}'::jsonb,   -- { fr, en }
  description jsonb not null default '{}'::jsonb,   -- { fr, en } paragraphes séparés par une ligne vide
  highlights  jsonb not null default '{}'::jsonb,   -- { fr: [], en: [] }
  stack       text[] not null default '{}',
  live_url    text not null default '',
  repo_url    text not null default '',
  cover       text not null default '',
  cover_style text not null default 'mockup' check (cover_style in ('screen', 'mockup', 'photo', 'type')),
  tint        text not null default '#E4DDD2',
  gallery     jsonb not null default '[]'::jsonb,   -- [{ src, size: full|half|third, fit: cover|contain, caption: { fr, en } }]
  featured    boolean not null default false,
  published   boolean not null default true,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists projects_sort_idx on public.projects (sort_order);

-- Mise à niveau d'une base créée avec une version précédente de ce script
-- (galerie, catégorie « Design graphique », couverture « photo »).
alter table public.projects add column if not exists gallery jsonb not null default '[]'::jsonb;
alter table public.projects drop constraint if exists projects_category_check;
alter table public.projects add constraint projects_category_check
  check (category in ('web', 'mobile', 'design', 'graphic', 'iot'));
alter table public.projects drop constraint if exists projects_cover_style_check;
alter table public.projects add constraint projects_cover_style_check
  check (cover_style in ('screen', 'mockup', 'photo', 'type'));

drop trigger if exists projects_touch on public.projects;
create trigger projects_touch before update on public.projects
  for each row execute function public.touch_updated_at();

alter table public.projects enable row level security;

drop policy if exists "projets: lecture" on public.projects;
create policy "projets: lecture" on public.projects
  for select to anon, authenticated
  using (published or (select public.is_admin()));

drop policy if exists "projets: ajout admin" on public.projects;
create policy "projets: ajout admin" on public.projects
  for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists "projets: modification admin" on public.projects;
create policy "projets: modification admin" on public.projects
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "projets: suppression admin" on public.projects;
create policy "projets: suppression admin" on public.projects
  for delete to authenticated
  using ((select public.is_admin()));

-- ─── 3. Contenu du site (une ligne par section) ────────────────────────
create table if not exists public.site_content (
  key        text primary key check (key in ('profile', 'hero', 'about', 'services', 'experience', 'skills')),
  value      jsonb not null,
  updated_at timestamptz not null default now()
);

drop trigger if exists site_content_touch on public.site_content;
create trigger site_content_touch before update on public.site_content
  for each row execute function public.touch_updated_at();

alter table public.site_content enable row level security;

drop policy if exists "contenu: lecture publique" on public.site_content;
create policy "contenu: lecture publique" on public.site_content
  for select to anon, authenticated
  using (true);

drop policy if exists "contenu: ajout admin" on public.site_content;
create policy "contenu: ajout admin" on public.site_content
  for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists "contenu: modification admin" on public.site_content;
create policy "contenu: modification admin" on public.site_content
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "contenu: suppression admin" on public.site_content;
create policy "contenu: suppression admin" on public.site_content
  for delete to authenticated
  using ((select public.is_admin()));

-- ─── 4. Messages du formulaire de contact ──────────────────────────────
create table if not exists public.messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 120),
  email      text not null check (char_length(email) between 3 and 200 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  subject    text check (subject is null or char_length(subject) <= 200),
  body       text not null check (char_length(body) between 1 and 5000),
  read       boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists messages_created_idx on public.messages (created_at desc);

alter table public.messages enable row level security;

drop policy if exists "messages: envoi public" on public.messages;
create policy "messages: envoi public" on public.messages
  for insert to anon, authenticated
  with check (read = false);

drop policy if exists "messages: lecture admin" on public.messages;
create policy "messages: lecture admin" on public.messages
  for select to authenticated
  using ((select public.is_admin()));

drop policy if exists "messages: modification admin" on public.messages;
create policy "messages: modification admin" on public.messages
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "messages: suppression admin" on public.messages;
create policy "messages: suppression admin" on public.messages
  for delete to authenticated
  using ((select public.is_admin()));

-- ─── 5. Droits d'accès à l'API (la RLS ci-dessus filtre ensuite) ────────
grant usage on schema public to anon, authenticated;
grant select on public.projects, public.site_content to anon, authenticated;
grant insert, update, delete on public.projects, public.site_content to authenticated;
grant insert on public.messages to anon, authenticated;
grant select, update, delete on public.messages to authenticated;
grant select on public.admins to authenticated;

-- ─── 6. Stockage des images (bucket public « media ») ──────────────────
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists "media: ajout admin" on storage.objects;
create policy "media: ajout admin" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));

drop policy if exists "media: modification admin" on storage.objects;
create policy "media: modification admin" on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));

drop policy if exists "media: suppression admin" on storage.objects;
create policy "media: suppression admin" on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));

-- ═══════════════════════════════════════════════════════════════════════
--  DERNIÈRE ÉTAPE (après avoir créé ton compte dans Authentication › Users) :
--
--  insert into public.admins (user_id)
--  select id from auth.users where email = 'charbeloke77@gmail.com'
--  on conflict do nothing;
-- ═══════════════════════════════════════════════════════════════════════
