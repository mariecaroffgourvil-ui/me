-- ME : à exécuter une fois dans Supabase (SQL Editor). Ne touche pas aux tables de Folio.
create table if not exists public.me_docs (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  doc text not null,
  data jsonb not null,
  version integer not null default 1,
  updated_at timestamptz not null default now(),
  primary key (user_id, doc)
);
alter table public.me_docs enable row level security;
revoke all on public.me_docs from anon;
grant select, insert, update, delete on public.me_docs to authenticated;
drop policy if exists "me: ses propres données" on public.me_docs;
create policy "me: ses propres données" on public.me_docs for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

insert into storage.buckets (id, name, public, file_size_limit)
values ('me-photos', 'me-photos', false, 5242880) on conflict (id) do nothing;
drop policy if exists "me: ses propres photos" on storage.objects;
create policy "me: ses propres photos" on storage.objects for all to authenticated
  using (bucket_id = 'me-photos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'me-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
