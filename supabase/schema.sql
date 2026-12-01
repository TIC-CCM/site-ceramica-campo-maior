-- ============================================================
--  Cerâmica Campo Maior — Schema do Supabase
--  Rode este arquivo UMA VEZ no painel: Supabase > SQL Editor > New query
-- ============================================================

-- Para gerar UUIDs
create extension if not exists pgcrypto;

-- ------------------------------------------------------------
-- Tabela de BLOCOS (o conteúdo do site, em ordem)
-- ------------------------------------------------------------
create table if not exists public.blocks (
  id         uuid primary key default gen_random_uuid(),
  type       text not null,
  content    jsonb not null default '{}'::jsonb,
  position   integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.blocks enable row level security;

-- Público pode LER
drop policy if exists "blocks public read" on public.blocks;
create policy "blocks public read" on public.blocks
  for select using (true);

-- Só quem está LOGADO pode escrever
drop policy if exists "blocks auth insert" on public.blocks;
create policy "blocks auth insert" on public.blocks
  for insert to authenticated with check (true);

drop policy if exists "blocks auth update" on public.blocks;
create policy "blocks auth update" on public.blocks
  for update to authenticated using (true) with check (true);

drop policy if exists "blocks auth delete" on public.blocks;
create policy "blocks auth delete" on public.blocks
  for delete to authenticated using (true);

-- ------------------------------------------------------------
-- Tabela de CONFIGURAÇÕES (nome, logo, cores, contato) — 1 linha só
-- ------------------------------------------------------------
create table if not exists public.settings (
  id   integer primary key default 1,
  data jsonb not null default '{}'::jsonb,
  constraint settings_single_row check (id = 1)
);

alter table public.settings enable row level security;

drop policy if exists "settings public read" on public.settings;
create policy "settings public read" on public.settings
  for select using (true);

drop policy if exists "settings auth update" on public.settings;
create policy "settings auth update" on public.settings
  for update to authenticated using (true) with check (true);

-- Valor inicial das configurações (cores e nome da Cerâmica Campo Maior)
insert into public.settings (id, data) values (
  1,
  '{"siteName":"Cerâmica Campo Maior","tagline":"desde 1983","logoUrl":"/logo.png","whatsapp":"","instagram":"","email":"","address":"","primaryColor":"#E2211C","secondaryColor":"#272B8C"}'::jsonb
) on conflict (id) do nothing;

-- ------------------------------------------------------------
-- Conteúdo inicial de exemplo (só entra se a tabela estiver vazia)
-- ------------------------------------------------------------
insert into public.blocks (type, content, position)
select 'title', '{"text":"Cerâmica Campo Maior","subtitle":"Qualidade e tradição desde 1983"}'::jsonb, 0
where not exists (select 1 from public.blocks);

insert into public.blocks (type, content, position)
select 'text', '{"body":"Edite todo este conteúdo entrando em /admin. Clique em \"Adicionar bloco\" para incluir títulos, textos, imagens, galerias, botões, contato, mapa e vídeos."}'::jsonb, 1
where not exists (select 1 from public.blocks where position = 1);

-- ------------------------------------------------------------
-- STORAGE: bucket público para as imagens do site
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('site-images', 'site-images', true)
on conflict (id) do nothing;

drop policy if exists "images public read" on storage.objects;
create policy "images public read" on storage.objects
  for select using (bucket_id = 'site-images');

drop policy if exists "images auth upload" on storage.objects;
create policy "images auth upload" on storage.objects
  for insert to authenticated with check (bucket_id = 'site-images');

drop policy if exists "images auth update" on storage.objects;
create policy "images auth update" on storage.objects
  for update to authenticated using (bucket_id = 'site-images');

drop policy if exists "images auth delete" on storage.objects;
create policy "images auth delete" on storage.objects
  for delete to authenticated using (bucket_id = 'site-images');

-- ============================================================
--  PRONTO. Depois crie seu usuário admin em:
--  Supabase > Authentication > Users > Add user (com e-mail e senha)
--  E DESATIVE cadastros públicos em:
--  Supabase > Authentication > Sign In / Providers > "Allow new users to sign up" = OFF
-- ============================================================
