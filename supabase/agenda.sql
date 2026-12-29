-- Agenda LP: autorização do Google (só o servidor lê) e contagem diária das leituras com IA
create table if not exists public.agenda_google (
  owner uuid primary key references auth.users on delete cascade,
  refresh text not null,
  criado timestamptz not null default now()
);
create table if not exists public.agenda_ia (
  owner uuid not null references auth.users on delete cascade,
  dia date not null default current_date,
  n int not null default 0,
  primary key (owner, dia)
);
alter table public.agenda_google enable row level security;
alter table public.agenda_ia enable row level security;
-- sem políticas de propósito: nem o próprio utilizador lê estas tabelas pela app
revoke all on public.agenda_google, public.agenda_ia from anon, authenticated;
grant select, insert, update, delete on public.agenda_google, public.agenda_ia to service_role;

-- soma uma leitura e devolve o total do dia (de uma vez só, para dois pedidos ao mesmo tempo não passarem o limite)
create or replace function public.agenda_ia_soma(o uuid) returns int
language sql security definer set search_path = '' as $$
  insert into public.agenda_ia(owner, dia, n) values (o, current_date, 1)
  on conflict (owner, dia) do update set n = public.agenda_ia.n + 1 returning n
$$;
revoke all on function public.agenda_ia_soma(uuid) from public, anon, authenticated;
grant execute on function public.agenda_ia_soma(uuid) to service_role;

-- "A dois": acesso da outra pessoa, por convite. Só se guarda o resumo (SHA-256) de cada convite e aparelho
create table if not exists public.agenda_par (
  owner uuid primary key references auth.users on delete cascade,
  cfg jsonb not null,
  criado timestamptz not null default now()
);
create table if not exists public.agenda_par_tok (
  h text primary key,
  owner uuid not null references auth.users on delete cascade,
  tipo text not null check (tipo in ('convite','aparelho')),
  expira timestamptz,
  usos int not null default 0,
  criado timestamptz not null default now(),
  visto timestamptz
);
create index if not exists agenda_par_tok_owner on public.agenda_par_tok (owner);
alter table public.agenda_par enable row level security;
alter table public.agenda_par_tok enable row level security;
revoke all on public.agenda_par, public.agenda_par_tok from anon, authenticated;
grant select, insert, update, delete on public.agenda_par, public.agenda_par_tok to service_role;
-- gasta um uso do convite (no máximo 3 aparelhos, dentro do prazo) e diz de quem é
create or replace function public.agenda_par_usa(p text) returns uuid
language sql security definer set search_path = '' as $$
  update public.agenda_par_tok set usos = usos + 1
  where h = p and tipo = 'convite' and usos < 3 and expira > now() returning owner
$$;
revoke all on function public.agenda_par_usa(text) from public, anon, authenticated;
grant execute on function public.agenda_par_usa(text) to service_role;
