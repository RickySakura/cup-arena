-- ============================================================
-- 群杯赛 Arena · Supabase 初始化脚本
-- 用法：Supabase 控制台 -> SQL Editor -> 新建查询 -> 粘贴执行
-- 执行完再到 Authentication -> Users -> Add user 创建管理员账号
-- （邮箱填到 .env 的 VITE_ADMIN_EMAIL，勾选 Auto Confirm User）
-- ============================================================

-- ---------- 游戏项目 ----------
create table if not exists public.games (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  theme      text not null default 'arena',
  accent     text,
  accent2    text,
  tagline    text,
  cover      text,
  created_at timestamptz not null default now()
);

-- ---------- 杯赛 ----------
create table if not exists public.cups (
  id              uuid primary key default gen_random_uuid(),
  game_id         uuid references public.games (id) on delete set null,
  title           text not null,
  subtitle        text,
  description     text,
  cover           text,
  status          text not null default 'signup'
                    check (status in ('draft', 'signup', 'ongoing', 'ended')),
  format          text,
  rules           jsonb not null default '[]'::jsonb,
  prizes          jsonb not null default '[]'::jsonb,
  custom_fields   jsonb not null default '[]'::jsonb,
  signup_deadline timestamptz,
  event_start     timestamptz,
  max_slots       int,
  created_at      timestamptz not null default now()
);

create index if not exists cups_game_id_idx on public.cups (game_id);

-- ---------- 报名记录 ----------
create table if not exists public.registrations (
  id         uuid primary key default gen_random_uuid(),
  cup_id     uuid not null references public.cups (id) on delete cascade,
  qq         text not null,
  nickname   text not null,
  game_uid   text,
  note       text,
  extra      jsonb not null default '{}'::jsonb,
  rank       int,
  created_at timestamptz not null default now()
);

create index if not exists registrations_cup_id_idx on public.registrations (cup_id);
-- 同一个杯赛里 QQ 号只报一次；重复插入时前端会提示「已经报过名啦」
create unique index if not exists registrations_cup_qq_uidx
  on public.registrations (cup_id, qq);

-- ---------- 对外只读视图（不含 QQ，保护群友隐私）----------
create or replace view public.public_entries as
  select id, cup_id, nickname, game_uid, note, extra, rank, created_at
  from public.registrations;

-- ============================================================
-- 行级安全策略
--   匿名访客：可读杯赛/游戏/脱敏名单，可提交报名
--   登录管理员（后台）：可读全部（含 QQ）并增删改
-- ============================================================

alter table public.games enable row level security;
alter table public.cups enable row level security;
alter table public.registrations enable row level security;

drop policy if exists "games public read" on public.games;
create policy "games public read" on public.games for select using (true);

drop policy if exists "games admin write" on public.games;
create policy "games admin write" on public.games for all to authenticated using (true) with check (true);

drop policy if exists "cups public read" on public.cups;
create policy "cups public read" on public.cups for select using (true);

drop policy if exists "cups admin write" on public.cups;
create policy "cups admin write" on public.cups for all to authenticated using (true) with check (true);

drop policy if exists "registrations anon insert" on public.registrations;
create policy "registrations anon insert" on public.registrations
  for insert to anon, authenticated with check (true);

drop policy if exists "registrations admin all" on public.registrations;
create policy "registrations admin all" on public.registrations
  for all to authenticated using (true) with check (true);

-- 视图授权：匿名可读脱敏名单
grant select on public.public_entries to anon, authenticated;
