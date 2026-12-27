# Arquitetura da app (v45)

## Avisos entre módulos (`src/js/app/00-eventos.js`)
As funcionalidades novas não "embrulham" funções de outros módulos: ouvem avisos.

| Aviso | Quando | Para quê |
|---|---|---|
| `registo:antes` | antes de abrir uma avaliação no formulário | preparar estado (fotos, saúde, postura, pesagem externa, registo de acessos) |
| `registo:aberto` | depois de a abrir (a app recalcula a seguir, uma vez) | preencher campos próprios, repor ecrãs |

Cada ouvinte corre isolado: se falhar, o erro fica no diagnóstico e o resto continua.

## Fases seguintes
1. `limparTudo` (20 embrulhos) → aviso `registo:novo`.
2. `reavaliar` (12) → aviso `registo:reavaliar`.
3. `calc`, `planoGerar`, `planoHTML` → avisos `calc:feito` e `plano:secoes`.
4. Reorganizar os ficheiros por área (cliente, saúde, medidas, testes, plano, nuvem, relatórios) em vez de por versão.
