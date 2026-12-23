-- Avaliação física LP: nuvem encriptada (o servidor só guarda texto cifrado)
create table if not exists public.registos (
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  id text not null,
  tipo text not null default 'avaliacao',
  cifra text not null default '',
  apagado boolean not null default false,
  atualizado timestamptz not null default now(),
  primary key (owner, id)
);
create index if not exists registos_owner_atualizado on public.registos (owner, atualizado);

create or replace function public.registos_tocar() returns trigger
language plpgsql set search_path = '' as $$
begin new.atualizado := clock_timestamp(); return new; end $$;
drop trigger if exists registos_tocar on public.registos;
create trigger registos_tocar before insert or update on public.registos
for each row execute function public.registos_tocar();

alter table public.registos enable row level security;
drop policy if exists "ler os meus" on public.registos;
drop policy if exists "criar os meus" on public.registos;
drop policy if exists "alterar os meus" on public.registos;
drop policy if exists "apagar os meus" on public.registos;
create policy "ler os meus" on public.registos for select to authenticated using ((select auth.uid()) = owner);
create policy "criar os meus" on public.registos for insert to authenticated with check ((select auth.uid()) = owner);
create policy "alterar os meus" on public.registos for update to authenticated using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
create policy "apagar os meus" on public.registos for delete to authenticated using ((select auth.uid()) = owner);
revoke all on public.registos from anon;
grant select, insert, update, delete on public.registos to authenticated;

-- Só o e-mail do Luís pode criar conta
create or replace function public.so_email_autorizado() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if lower(coalesce(new.email, '')) <> 'luis.garraio@gmail.com' then
    raise exception 'Registo não autorizado';
  end if;
  return new;
end $$;
drop trigger if exists so_email_autorizado on auth.users;
create trigger so_email_autorizado before insert on auth.users
for each row execute function public.so_email_autorizado();
