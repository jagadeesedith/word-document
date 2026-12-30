create table if not exists public.documents (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 name text not null, html text not null, layout jsonb not null, revision integer not null default 1, updated_at timestamptz not null default now()
);
create table if not exists public.document_versions (
 document_id uuid not null references public.documents(id) on delete cascade, revision integer not null,
 name text not null, html text not null, layout jsonb not null, created_at timestamptz not null default now(), primary key(document_id,revision)
);
alter table public.documents enable row level security;
alter table public.document_versions enable row level security;
create policy documents_owner on public.documents for all to authenticated using(owner_id=auth.uid()) with check(owner_id=auth.uid());
create policy versions_read on public.document_versions for select to authenticated using(exists(select 1 from public.documents d where d.id=document_id and d.owner_id=auth.uid()));
revoke all on public.documents, public.document_versions from anon, authenticated;
grant select, insert, delete on public.documents to authenticated;
grant update(name,html,layout) on public.documents to authenticated;
grant select on public.document_versions to authenticated;
create or replace function public.bump_document_revision() returns trigger language plpgsql set search_path='' as $$ begin new.revision=old.revision+1; new.updated_at=now(); return new; end $$;
create or replace function public.snapshot_document() returns trigger language plpgsql security definer set search_path='' as $$ begin insert into public.document_versions(document_id,revision,name,html,layout) values(new.id,new.revision,new.name,new.html,new.layout); return new; end $$;
revoke execute on function public.snapshot_document() from public;
create trigger document_revision before update on public.documents for each row execute function public.bump_document_revision();
create trigger document_snapshot after insert or update on public.documents for each row execute function public.snapshot_document();
create index if not exists documents_owner_updated on public.documents(owner_id,updated_at desc);
