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
