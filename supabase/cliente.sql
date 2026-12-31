-- App do cliente: um acesso por cliente. O servidor guarda só o resumo (SHA-256) do código e dados cifrados com a chave que vai no link.
create table if not exists public.cli_acessos (
  h text primary key check (h ~ '^[0-9a-f]{64}$'),
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  pub jsonb not null,
  cifra text not null check (length(cifra) < 400000),
  teste boolean not null default false,
  criado timestamptz not null default now(),
  atualizado timestamptz not null default now(),
  visto timestamptz,
  aparelhos int not null default 0,
  env_dia date,
  env_n int not null default 0
);
create index if not exists cli_acessos_owner on public.cli_acessos (owner);
alter table public.cli_acessos enable row level security;
drop policy if exists "acessos do dono" on public.cli_acessos;
create policy "acessos do dono" on public.cli_acessos for all to authenticated
  using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
revoke all on public.cli_acessos from anon;
grant select, insert, update, delete on public.cli_acessos to authenticated;

-- ler: só com o código certo. modo 'novo' = primeira vez neste aparelho; 'ver' = pré-visualização do treinador (não conta)
create or replace function public.cli_ler(t text, modo text default '') returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare k text := encode(sha256(convert_to(coalesce(t, ''), 'utf8')), 'hex'); r jsonb;
begin
  if modo <> 'ver' then
    update public.cli_acessos set visto = now(), aparelhos = aparelhos + (case when modo = 'novo' then 1 else 0 end) where h = k;
  end if;
  select jsonb_build_object('cifra', a.cifra, 'pub', a.pub, 'atualizado', a.atualizado) into r from public.cli_acessos a where a.h = k;
  return r;
end $$;

-- enviar: respostas do cliente, cifradas com a chave pública do treinador. No máximo 20 por dia
create or replace function public.cli_enviar(t text, c text) returns boolean
language plpgsql volatile security definer set search_path = '' as $$
declare k text := encode(sha256(convert_to(coalesce(t, ''), 'utf8')), 'hex'); o uuid;
begin
  if c is null or length(c) > 20000 then return false; end if;
  update public.cli_acessos set env_n = case when env_dia = current_date then env_n + 1 else 1 end, env_dia = current_date, visto = now()
    where h = k and (env_dia is distinct from current_date or env_n < 20) returning owner into o;
  if o is null then return false; end if;
  insert into public.pre_respostas(owner, token, cifra) values (o, k, c);
  return true;
end $$;
revoke all on function public.cli_ler(text, text) from public;
revoke all on function public.cli_enviar(text, text) from public;
grant execute on function public.cli_ler(text, text) to anon, authenticated;
grant execute on function public.cli_enviar(text, text) to anon, authenticated;
