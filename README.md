# Avaliação física LP

App de avaliação física do Luís Pereira (personal trainer). Funciona no tablet, telemóvel e computador, sem internet, com os dados encriptados.

## Estrutura

| Pasta | O que tem |
|---|---|
| `src/index.html` | Estrutura da página (os estilos e scripts entram por `<!--@inclui ...-->`) |
| `src/css/` | Estilos, por blocos |
| `src/js/cofre.js` | Encriptação (AES-256-GCM; chave protegida pelo PIN e pelo código de recuperação) |
| `src/js/entrada.js` | Página de entrada, PIN e bloqueio |
| `src/js/app/` | A app, por módulos (a ordem está em `ORDEM.txt`) |
| `src/pages/cliente.html` | Página do cliente: relatório partilhado, pulso e parecer médico |
| `src/pages/cliente-fluxo.js` | Percurso do cliente no telemóvel: pré-avaliação e avaliação à distância |
| `supabase/` | Base de dados da Nuvem LP (tabelas, regras de acesso, funções) |
| `tools/` | `montar.py` (junta os módulos) e `tablet.py` (gera a versão instalável) |
| `docs/` | Versão publicada no GitHub Pages (gerada, não editar à mão) |
| `src/agenda/` | Agenda LP independente (sai para `docs/agenda/`); `supabase/agenda.sql` e `supabase/functions/agenda-lp` são a parte da nuvem |
| `src/js/app/62-v87-sessoes.js` | Conta de sessões e pacotes, igual nas duas apps. A Agenda só publica as sessões do Google (`agenda:sessoes`, encriptado); só a Avaliação grava na Sala PT |
| `src/agenda/aulas/` | Preparador de aulas: biblioteca de exercícios, motor (gera, mede e confere) e ecrãs. As coreografias e as músicas são do utilizador e nunca entram neste repositório |
| `tests/` | Testes automáticos (Playwright) |

## Publicar uma alteração

```
python3 tools/montar.py      # gera dist/avaliacao-lp.html (versão claude.ai)
python3 tools/tablet.py      # gera docs/ (versão instalável)
python3 tests/correr.py      # confirma que está tudo bem
git add -A && git commit -m "..." && git push
```

A cada `push`, o GitHub corre os testes sozinho (separador **Actions**). Se algum falhar, aparece a vermelho e a versão anterior continua a funcionar. Qualquer versão pode ser reposta a partir do histórico.

## GitHub Pages

Settings › Pages › Source: *Deploy from a branch* › Branch `main`, pasta `/docs`.

## Privacidade

- As avaliações, fotos, rascunhos e o registo de acessos ficam encriptados no aparelho.
- A Nuvem LP (Supabase) só recebe texto cifrado. A chave nunca sai dos aparelhos do Luís.
- Na avaliação à distância, o progresso do cliente fica no telemóvel dele, encriptado com a chave do link, e é apagado no envio.
- Os links de pré-avaliação e de relatório são de uso limitado. A chave do relatório vai depois do `#` e nunca chega ao servidor.
