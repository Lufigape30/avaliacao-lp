# Avaliação LP – app para tablet

App própria, instalável no tablet, com o ícone LP. Funciona sem internet.

## O que muda em relação à versão do Claude
- As avaliações e as fotos ficam guardadas **no tablet**.
- O botão **Drive** abre o menu Partilhar do Android. Escolhe **Drive** e a pasta do cliente para guardar os 2 PDFs.
- **Cópia de segurança** (no Histórico): cria um ficheiro **encriptado** com todas as avaliações e fotos. Para o abrir noutro aparelho é preciso o código de recuperação. Com a Nuvem LP ligada já não é obrigatória, mas continua a ser boa prática.
- **Repor cópia**: recupera tudo a partir desse ficheiro. A cópia funciona nas duas versões, por isso serve para passar o histórico do computador para o tablet e ao contrário.
- **Exportar Excel**: cria uma folha com todas as avaliações e a evolução de cada cliente.
- Não tem o envio nem a importação da Premium Coach, nem o rascunho no Gmail: isso só funciona na versão do Claude. A reavaliação abre o Google Calendar para confirmares o evento.

## Pôr a app online (uma vez) – GitHub Pages, gratuito
1. Cria uma conta em github.com, ou entra se já tiveres uma.
2. Carrega em **New repository**, dá-lhe o nome `avaliacao-lp`, escolhe **Public** e carrega em **Create repository**.
3. Carrega em **uploading an existing file** e arrasta **todo o conteúdo** desta pasta: `index.html`, `cliente.html`, `manifest.webmanifest`, `sw.js` e as pastas `icons`, `lib` e `fonts`. Depois carrega em **Commit changes**.
4. Vai a **Settings → Pages**. Em **Branch** escolhe `main` / `(root)` e carrega em **Save**.
5. Ao fim de 1 ou 2 minutos a app fica em: `https://O-TEU-UTILIZADOR.github.io/avaliacao-lp/`

O código da app fica público. As avaliações e as fotos dos clientes **nunca** vão para o GitHub.

## Nuvem LP (sincronização encriptada)
1. Na app instalada: ⚙ Definições › **Nuvem LP** › **Enviar link de entrada** (só o teu e-mail está autorizado).
2. Abre o link do e-mail **no mesmo aparelho** e volta a entrar com o PIN. Fica ligada.
3. Noutro aparelho: faz o mesmo e, quando a app pedir, escreve o **código de recuperação** do primeiro aparelho. A partir daí os dois partilham o mesmo cofre.
Tudo sai do aparelho já encriptado: o servidor (Supabase, Europa) não consegue ler nada.

## Importar pesagens e documentos médicos
- Composição corporal › **Importar pesagem de outro profissional**: PDF, CSV ou Excel (InBody, Tanita…). Nesta versão, as fotos de relatórios são preenchidas à mão; na versão do Claude, o Claude lê-as.
- PAR-Q+ › **Importar documento médico**: a informação vai para a ficha de saúde do cliente, com alertas e considerações para o treino. Fica guardada só a informação extraída, encriptada.

## Pré-avaliação e relatório para o cliente
- Clientes › **Enviar link ao cliente**: QR ou WhatsApp. O cliente responde no telemóvel ao PAR-Q+, estilo de vida e consentimento com assinatura. As respostas chegam encriptadas e abrem a avaliação já preenchida.
- No histórico, **Link cliente** cria um relatório interativo privado (30 dias). Podes revogá-lo em **RGPD**.

## Instalar no tablet
1. Abre esse endereço no **Chrome** do tablet.
2. Carrega no botão dourado **Instalar como app**, no topo da página. Se não aparecer, usa ⋮ → **Instalar app** / **Adicionar ao ecrã principal**.
3. O ícone LP fica no ecrã principal. A partir daí a app abre mesmo sem internet.

## Atualizar a app no futuro
Substitui os ficheiros no repositório do GitHub. O tablet apanha a versão nova da próxima vez que abrires a app com internet. Os dados não se perdem.

## Cuidados
- Não limpes os dados do Chrome nem desinstales a app sem fazer antes uma cópia de segurança.
- Bloqueia o tablet com PIN: tem dados de saúde dos teus clientes (RGPD).
