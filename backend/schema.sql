-- =====================================================================
-- VIBE ISO — database (Supabase / Postgres)
-- Paste this whole file into Supabase → SQL Editor → New query → Run.
-- Safe to run once on a fresh project.
-- =====================================================================

create extension if not exists citext;

-- ---------- PROFILES (public) ----------------------------------------
create table public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  username     citext unique not null check (username ~ '^[a-z0-9_.]{2,24}$'),
  display_name text check (char_length(display_name) <= 40),
  avatar_url   text,
  bio          text check (char_length(bio) <= 80),
  badge_mode   text not null default 'auto' check (badge_mode in ('auto','pick')),
  badge_pick   text[] not null default '{}' check (cardinality(badge_pick) <= 3),
  badges       jsonb not null default '{}',          -- {badge_id: 'YYYY-MM-DD'}
  remix_default boolean not null default true,
  in_popular   boolean not null default true,
  created_at   timestamptz not null default now()
);

-- ---------- PRIVATE PROFILE (only the owner can read) ----------------
create table public.profile_private (
  id           uuid primary key references public.profiles(id) on delete cascade,
  phone        text check (phone ~ '^\+[0-9]{1,4} [0-9]{6,13}$'),
  offers_wa    boolean not null default false,
  offers_email boolean not null default false,
  offers_at    timestamptz
);

-- ---------- ENTITLEMENTS (Pro / HD credits) --------------------------
-- Users can READ their own row but never change it.
-- Only the server (PayPal webhook, service role) writes here.
create table public.entitlements (
  user_id      uuid primary key references public.profiles(id) on delete cascade,
  pro_until    timestamptz,
  hd_credits   int not null default 0 check (hd_credits >= 0),
  hd_bought    int not null default 0,
  updated_at   timestamptz not null default now()
);

-- ---------- PROJECTS (private drafts, autosaved) ---------------------
create table public.projects (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  title       text not null default 'Untitled' check (char_length(title) between 1 and 60),
  scene       jsonb not null default '{"v":2,"o":[]}',   -- compact scene (see site code: SCN.pack)
  remix_of    uuid,                                       -- post id it was remixed from
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check (octet_length(scene::text) < 200000)              -- ~200 KB hard cap per scene
);
create index on public.projects (user_id, updated_at desc);

-- ---------- REVISIONS (frozen copies: one per publish / manual save) -
create table public.revisions (
  id          uuid primary key default gen_random_uuid(),
  project_id  uuid not null references public.projects(id) on delete cascade,
  user_id     uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  scene       jsonb not null,
  n_objects   int not null default 0,
  created_at  timestamptz not null default now(),
  check (octet_length(scene::text) < 200000)
);
create index on public.revisions (project_id, created_at desc);

-- ---------- POSTS (what shows in the feed) ---------------------------
create table public.posts (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  project_id    uuid references public.projects(id) on delete set null,
  revision_id   uuid not null references public.revisions(id) on delete restrict,
  title         text not null check (char_length(title) between 1 and 60),
  caption       text check (char_length(caption) <= 280),
  category      text not null default 'concepts'
                check (category in ('villas','buildings','landscape','interior','urban','concepts')),
  mode          text not null default 'simple' check (mode in ('simple','shadow','wire')),
  bg            text not null default '#F1ECE3' check (bg ~ '^#[0-9A-Fa-f]{6}$'),
  allow_remix   boolean not null default true,
  remix_of      uuid references public.posts(id) on delete set null,
  like_count    int not null default 0,
  comment_count int not null default 0,
  remix_count   int not null default 0,
  created_at    timestamptz not null default now()
);
create index on public.posts (created_at desc);
create index on public.posts (user_id, created_at desc);
create index on public.posts (category, created_at desc);
create index on public.posts (like_count desc, created_at desc);

-- ---------- LIKES / COMMENTS / FOLLOWS / BOOKMARKS / REPORTS ---------
create table public.likes (
  user_id    uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  post_id    uuid not null references public.posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)                          -- one like per person per post
);
create index on public.likes (post_id);

create table public.comments (
  id         uuid primary key default gen_random_uuid(),
  post_id    uuid not null references public.posts(id) on delete cascade,
  user_id    uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  body       text not null check (char_length(trim(body)) between 1 and 500),
  created_at timestamptz not null default now()
);
create index on public.comments (post_id, created_at);

create table public.follows (
  follower_id  uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at   timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)                     -- can't follow yourself
);
create index on public.follows (following_id);

create table public.bookmarks (
  user_id    uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  post_id    uuid not null references public.posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

create table public.reports (
  id          uuid primary key default gen_random_uuid(),
  reporter_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  post_id     uuid references public.posts(id) on delete cascade,
  user_id     uuid references public.profiles(id) on delete cascade,
  reason      text not null check (char_length(reason) between 3 and 300),
  created_at  timestamptz not null default now(),
  check (post_id is not null or user_id is not null)
);

-- =====================================================================
-- ROW LEVEL SECURITY — enforced by the database, not by hidden buttons
-- =====================================================================
alter table public.profiles        enable row level security;
alter table public.profile_private enable row level security;
alter table public.entitlements    enable row level security;
alter table public.projects        enable row level security;
alter table public.revisions       enable row level security;
alter table public.posts           enable row level security;
alter table public.likes           enable row level security;
alter table public.comments        enable row level security;
alter table public.follows         enable row level security;
alter table public.bookmarks       enable row level security;
alter table public.reports         enable row level security;

-- profiles: everyone reads, owner edits own row (not id / created_at / badges)
create policy "profiles read"   on public.profiles for select using (true);
create policy "profiles update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.profiles from authenticated, anon;
grant update (username, display_name, avatar_url, bio, badge_mode, badge_pick, remix_default, in_popular)
  on public.profiles to authenticated;

-- private profile: owner only
create policy "private own read"   on public.profile_private for select using (id = auth.uid());
create policy "private own update" on public.profile_private for update using (id = auth.uid()) with check (id = auth.uid());

-- entitlements: owner reads, nobody (but the server) writes
create policy "entitlements own read" on public.entitlements for select using (user_id = auth.uid());

-- projects: owner only (drafts are private)
create policy "projects own all" on public.projects for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- revisions: owner, or anyone if a post shows it
create policy "revisions read" on public.revisions for select using (
  user_id = auth.uid() or exists (select 1 from public.posts p where p.revision_id = revisions.id));
create policy "revisions insert" on public.revisions for insert with check (
  user_id = auth.uid() and exists (select 1 from public.projects pr where pr.id = project_id and pr.user_id = auth.uid()));
create policy "revisions delete" on public.revisions for delete using (user_id = auth.uid());

-- posts: everyone reads; owner creates (only from own revision), edits text, deletes
create policy "posts read"   on public.posts for select using (true);
create policy "posts insert" on public.posts for insert with check (
  user_id = auth.uid() and exists (select 1 from public.revisions r where r.id = revision_id and r.user_id = auth.uid()));
create policy "posts update" on public.posts for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "posts delete" on public.posts for delete using (user_id = auth.uid());
revoke update on public.posts from authenticated, anon;
grant update (title, caption, category, allow_remix) on public.posts to authenticated;

-- likes / bookmarks / follows: act only as yourself
create policy "likes read"   on public.likes for select using (true);
create policy "likes insert" on public.likes for insert with check (user_id = auth.uid());
create policy "likes delete" on public.likes for delete using (user_id = auth.uid());

create policy "bookmarks own" on public.bookmarks for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "follows read"   on public.follows for select using (true);
create policy "follows insert" on public.follows for insert with check (follower_id = auth.uid());
create policy "follows delete" on public.follows for delete using (follower_id = auth.uid());

-- comments: everyone reads; write as yourself; delete own, or any on your post
create policy "comments read"   on public.comments for select using (true);
create policy "comments insert" on public.comments for insert with check (user_id = auth.uid());
create policy "comments delete" on public.comments for delete using (
  user_id = auth.uid() or exists (select 1 from public.posts p where p.id = post_id and p.user_id = auth.uid()));

-- reports: write only
create policy "reports insert" on public.reports for insert with check (reporter_id = auth.uid());

-- =====================================================================
-- TRIGGERS & FUNCTIONS
-- =====================================================================

-- new sign-up → profile + private + entitlements rows
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare base text; uname text; n int := 0;
begin
  base := regexp_replace(lower(coalesce(new.raw_user_meta_data->>'username', split_part(new.email,'@',1))), '[^a-z0-9_.]', '', 'g');
  if new.email = 'vibestudio404@gmail.com' then base := 'vibe_studio1'; end if;
  if char_length(base) < 2 then base := 'user'; end if;
  base := left(base, 20); uname := base;
  while exists (select 1 from public.profiles where username = uname) loop
    n := n + 1; uname := base || n::text;
  end loop;
  insert into public.profiles (id, username, display_name) values (new.id, uname, coalesce(new.raw_user_meta_data->>'full_name', uname));
  insert into public.profile_private (id) values (new.id);
  insert into public.entitlements (user_id, pro_until)
    values (new.id, case when new.email = 'vibestudio404@gmail.com' then '2100-01-01'::timestamptz end);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- keep updated_at fresh
create or replace function public.touch() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
create trigger projects_touch before update on public.projects for each row execute function public.touch();

-- counters (likes / comments) kept by the database, not the browser
create or replace function public.count_likes() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then update public.posts set like_count = like_count + 1 where id = new.post_id;
  else update public.posts set like_count = greatest(like_count - 1, 0) where id = old.post_id; end if;
  return null;
end $$;
create trigger likes_count after insert or delete on public.likes for each row execute function public.count_likes();

create or replace function public.count_comments() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then update public.posts set comment_count = comment_count + 1 where id = new.post_id;
  else update public.posts set comment_count = greatest(comment_count - 1, 0) where id = old.post_id; end if;
  return null;
end $$;
create trigger comments_count after insert or delete on public.comments for each row execute function public.count_comments();

-- keep at most 20 revisions per project (never delete one a post uses)
create or replace function public.trim_revisions() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from public.revisions r
  where r.project_id = new.project_id
    and not exists (select 1 from public.posts p where p.revision_id = r.id)
    and r.id not in (select id from public.revisions where project_id = new.project_id order by created_at desc limit 20);
  return null;
end $$;
create trigger revisions_trim after insert on public.revisions for each row execute function public.trim_revisions();

-- REMIX: copy a published revision into a NEW project of the caller.
-- The original post / project / revision are never touched.
create or replace function public.remix_post(p_post uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare p public.posts; sc jsonb; new_id uuid;
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  select * into p from public.posts where id = p_post;
  if not found then raise exception 'post not found'; end if;
  if not p.allow_remix and p.user_id <> auth.uid() then raise exception 'remix not allowed'; end if;
  select scene into sc from public.revisions where id = p.revision_id;
  insert into public.projects (user_id, title, scene, remix_of)
    values (auth.uid(), left('Remix of ' || p.title, 60), sc, p.id) returning id into new_id;
  update public.posts set remix_count = remix_count + 1 where id = p.id;
  return new_id;
end $$;
grant execute on function public.remix_post(uuid) to authenticated;

-- delete my account (everything cascades: profile, projects, posts, likes…)
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  delete from auth.users where id = auth.uid();
end $$;
grant execute on function public.delete_my_account() to authenticated;

-- feed view with author info (respects the posts/profiles policies)
create view public.feed with (security_invoker = true) as
  select p.*, pr.username, pr.display_name, pr.avatar_url
  from public.posts p join public.profiles pr on pr.id = p.user_id;

-- =====================================================================
-- STORAGE: avatars bucket (public read, each user writes only own folder)
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 204800, array['image/webp','image/jpeg','image/png'])
on conflict (id) do nothing;

create policy "avatars read"   on storage.objects for select using (bucket_id = 'avatars');
create policy "avatars write"  on storage.objects for insert with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars update" on storage.objects for update using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars delete" on storage.objects for delete using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- ===== STORE + ADMIN (27 Dec 2026) — applied as migrations store_admin, store_admin_grants =====
-- tables: admins, products, product_files (admin only), orders, visits, site_settings; storage bucket 'store'
-- rpc: is_admin(), checkout(id,country) -> download link + order row, track_visit(country), set_my_country(country), admin_stats()
-- product_sales (29 Dec 2026): products.sale_price, products.sale_ends; current_price(product) is what checkout() charges
