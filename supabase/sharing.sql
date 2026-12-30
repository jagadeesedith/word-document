-- Run after schema.sql. Owner-only sharing administration.
begin;
create table if not exists public.document_shares (
 id uuid primary key default gen_random_uuid(), document_id uuid not null references public.documents(id) on delete cascade,
 token uuid not null unique default gen_random_uuid(), permission text not null check(permission in ('view','edit')),
 created_at timestamptz not null default now(), revoked boolean not null default false
);
create table if not exists public.document_members (
 share_id uuid not null references public.document_shares(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade, primary key(share_id,user_id)
);
alter table public.document_shares enable row level security;
alter table public.document_members enable row level security;
revoke all on public.document_shares,public.document_members from anon,authenticated;
create or replace function public.can_edit_shared(doc uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.document_shares s join public.document_members m on m.share_id=s.id where s.document_id=doc and not s.revoked and s.permission='edit' and m.user_id=auth.uid());
$$;
revoke all on function public.can_edit_shared(uuid) from public;
grant execute on function public.can_edit_shared(uuid) to authenticated;
drop policy if exists shared_read on public.documents;
create policy shared_read on public.documents for select to authenticated using(public.can_edit_shared(id));
drop policy if exists shared_update on public.documents;
create policy shared_update on public.documents for update to authenticated using(public.can_edit_shared(id)) with check(public.can_edit_shared(id));
create or replace function public.create_share(doc uuid, mode text) returns uuid language plpgsql security definer set search_path='' as $$ declare result uuid; begin
 if not exists(select 1 from public.documents where id=doc and owner_id=auth.uid()) then raise exception 'Not authorized'; end if;
 insert into public.document_shares(document_id,permission) values(doc,mode) returning token into result; return result; end $$;
create or replace function public.list_shares(doc uuid) returns table(id uuid,token uuid,permission text,revoked boolean) language sql security definer set search_path='' as $$
 select s.id,s.token,s.permission,s.revoked from public.document_shares s join public.documents d on d.id=s.document_id where d.id=doc and d.owner_id=auth.uid() order by s.created_at desc; $$;
create or replace function public.change_share(share uuid, mode text, revoke_link boolean) returns void language plpgsql security definer set search_path='' as $$ begin
 update public.document_shares s set permission=mode,revoked=revoke_link from public.documents d where s.id=share and d.id=s.document_id and d.owner_id=auth.uid(); if not found then raise exception 'Not authorized'; end if; end $$;
create or replace function public.preview_share(link uuid) returns table(id uuid,name text,html text,layout jsonb,revision integer,permission text) language sql security definer set search_path='' as $$
 select d.id,d.name,d.html,d.layout,d.revision,s.permission from public.document_shares s join public.documents d on d.id=s.document_id where s.token=link and not s.revoked; $$;
create or replace function public.join_share(link uuid) returns uuid language plpgsql security definer set search_path='' as $$ declare s public.document_shares%rowtype; begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 select * into s from public.document_shares where token=link and not revoked and permission='edit'; if not found then raise exception 'Invalid edit link'; end if;
 insert into public.document_members values(s.id,auth.uid()) on conflict do nothing; return s.document_id; end $$;
revoke all on function public.create_share(uuid,text),public.list_shares(uuid),public.change_share(uuid,text,boolean),public.preview_share(uuid),public.join_share(uuid) from public;
grant execute on function public.create_share(uuid,text),public.list_shares(uuid),public.change_share(uuid,text,boolean),public.join_share(uuid) to authenticated;
grant execute on function public.preview_share(uuid) to anon,authenticated;
do $$ begin if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='documents') then alter publication supabase_realtime add table public.documents; end if; end $$;
commit;
