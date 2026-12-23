-- Fase 2: pré-avaliação pelo telemóvel do cliente e relatório partilhado (tudo encriptado de ponta a ponta)
create table if not exists public.convites (
  token text primary key,
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  pub jsonb not null,
  info jsonb not null default '{}'::jsonb,
  criado timestamptz not null default now(),
  expira timestamptz not null,
  usado boolean not null default false
);
alter table public.convites enable row level security;
drop policy if exists "convites do dono" on public.convites;
create policy "convites do dono" on public.convites for all to authenticated
  using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
revoke all on public.convites from anon;
grant select, insert, update, delete on public.convites to authenticated;

create table if not exists public.pre_respostas (
  id bigint generated always as identity primary key,
  owner uuid not null references auth.users on delete cascade,
  token text not null,
  cifra text not null,
  criado timestamptz not null default now()
);
alter table public.pre_respostas enable row level security;
drop policy if exists "ler respostas" on public.pre_respostas;
drop policy if exists "apagar respostas" on public.pre_respostas;
create policy "ler respostas" on public.pre_respostas for select to authenticated using ((select auth.uid()) = owner);
create policy "apagar respostas" on public.pre_respostas for delete to authenticated using ((select auth.uid()) = owner);
revoke all on public.pre_respostas from anon;
grant select, delete on public.pre_respostas to authenticated;

create table if not exists public.partilhas (
  token text primary key,
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  cifra text not null,
  info jsonb not null default '{}'::jsonb,
  criado timestamptz not null default now(),
  expira timestamptz not null,
  revogado boolean not null default false
);
alter table public.partilhas enable row level security;
drop policy if exists "partilhas do dono" on public.partilhas;
create policy "partilhas do dono" on public.partilhas for all to authenticated
  using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
revoke all on public.partilhas from anon;
grant select, insert, update, delete on public.partilhas to authenticated;

-- funções públicas: só funcionam com um token válido, não usado e dentro do prazo
create or replace function public.ler_convite(t text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('pub', c.pub, 'info', c.info, 'expira', c.expira)
  from public.convites c where c.token = t and not c.usado and c.expira > now()
$$;
create or replace function public.entregar_pre(t text, c text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare o uuid;
begin
  if length(c) > 4000000 then raise exception 'Resposta demasiado grande'; end if;
  select owner into o from public.convites where token = t and not usado and expira > now() for update;
  if o is null then return false; end if;
  insert into public.pre_respostas(owner, token, cifra) values (o, t, c);
  update public.convites set usado = true where token = t;
  return true;
end $$;
create or replace function public.ler_partilha(t text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('cifra', p.cifra, 'expira', p.expira)
  from public.partilhas p where p.token = t and not p.revogado and p.expira > now()
$$;
revoke all on function public.ler_convite(text) from public;
revoke all on function public.entregar_pre(text, text) from public;
revoke all on function public.ler_partilha(text) from public;
grant execute on function public.ler_convite(text) to anon, authenticated;
grant execute on function public.entregar_pre(text, text) to anon, authenticated;
grant execute on function public.ler_partilha(text) to anon, authenticated;

-- limpeza automática: convites e partilhas expirados há mais de 30 dias
create or replace function public.limpar_expirados() returns void
language sql security definer set search_path = '' as $$
  delete from public.convites where expira < now() - interval '30 days';
  delete from public.partilhas where expira < now() - interval '30 days';
$$;
