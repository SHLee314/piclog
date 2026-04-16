-- PicLog — Supabase schema (posts + optional storage)
-- Run in SQL Editor or via migration after creating a project.

-- 1) Posts table (public read/write for MVP; tighten RLS for production)
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid (),
  title text not null check (char_length(title) <= 200),
  body text not null check (char_length(body) <= 20000),
  image_url text,
  created_at timestamptz not null default now()
);

create index if not exists posts_created_at_desc on public.posts (created_at desc);

alter table public.posts enable row level security;

-- Anonymous MVP: anyone can read and insert. Replace with auth policies when you add users.
create policy "posts_select_all" on public.posts for select using (true);
create policy "posts_insert_all" on public.posts for insert with check (true);

-- Optional: restrict insert to service role only:
-- drop policy if exists "posts_insert_all" on public.posts;
-- create policy "posts_insert_service" on public.posts
--   for insert to service_role using (true) with check (true);

-- 2) Storage bucket for images (create bucket "post-images" in Dashboard or SQL below)
insert into storage.buckets (id, name, public)
values ('post-images', 'post-images', true)
on conflict (id) do nothing;

-- Allow public read; allow anonymous upload for MVP (remove in production)
create policy "post_images_public_read"
on storage.objects for select
using (bucket_id = 'post-images');

create policy "post_images_public_upload"
on storage.objects for insert
with check (bucket_id = 'post-images');

-- After upload, store the public URL in posts.image_url, e.g.
-- https://<project-ref>.supabase.co/storage/v1/object/public/post-images/<path>
