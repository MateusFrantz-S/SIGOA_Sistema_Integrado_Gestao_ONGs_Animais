# SIGOA – Guia de instalação: como colocar o sistema no ar

Este guia leva uma ONG do zero até o SIGOA funcionando na internet, com **o seu próprio banco de dados**, fotos, lembrete por e-mail e proteção contra desligamento por inatividade. O código é o mesmo para todo mundo; o que muda são as chaves de cada instalação.

**Você vai precisar de contas gratuitas em:** GitHub, Supabase (banco de dados e login), Vercel (site) e imgbb (fotos). Opcionalmente, uma conta de e-mail (Gmail ou Outlook) para os avisos de castração. Tempo estimado: 40 a 60 minutos.

## Visão geral

| Peça | Serviço | Para que serve |
|---|---|---|
| Código | GitHub | Guarda o código e atualiza o site a cada mudança |
| Site | Vercel | Deixa o site no ar 24 horas |
| Banco de dados e login | Supabase | Animais, pessoas, adoções e usuários |
| Fotos | imgbb | Hospeda as fotos dos animais |
| E-mail (opcional) | Gmail/Outlook (SMTP) | Avisa o adotante e a gestão sobre a castração |

---

## Parte 1 – Pegar o código

1. Entre no GitHub e abra o repositório do SIGOA.
2. Clique em **Fork** (canto superior direito) para criar a **sua** cópia. É ela que você vai publicar.
3. (Opcional, para rodar no seu computador) Clique em **Code → Download ZIP**, ou use `git clone`.

## Parte 2 – Criar o banco de dados (Supabase)

1. Entre em **supabase.com**, faça login e clique em **New project**.
2. Dê um nome (ex.: `sigoa-nome-da-ong`), crie uma **senha do banco** (guarde em local seguro) e escolha a região mais próxima (South America – São Paulo).
3. Aguarde 1 a 2 minutos até o projeto ficar pronto.

## Parte 3 – Criar as tabelas (SQL)

Abra **SQL Editor → New query**. Para cada arquivo abaixo, **na ordem**, copie todo o conteúdo da pasta `banco-de-dados/` do código, cole e clique em **Run** (deve aparecer *Success*).

| Ordem | Arquivo | O que faz | Quando rodar |
|---|---|---|---|
| 1 | `instalar-banco.sql` | Cria todas as tabelas (animais, pessoas, adoções, tratamentos, histórico médico, etc.) | Sempre, uma vez |
| 2 | `fotos-animais.sql` | Cria a tabela `animal_fotos`, que guarda o link de cada foto | Sempre, uma vez |
| 3 | `manter-ativo.sql` | Cria a função que impede o banco de ser pausado | Sempre, uma vez |
| 4 | `atualizacao-v8.sql` | Cria a **foto de capa** do animal e o registro dos **avisos de castração** enviados por e-mail | Sempre, uma vez, depois do `fotos-animais.sql` |
| 5 | `atualizacao-v9.sql` | Cria as **listas de espécie, raça e cor** (autocompletar e cadastro de itens novos) | Sempre, uma vez, depois do `atualizacao-v8.sql` |
| 6 | `usuarios-admin.sql` | Cria as tabelas de perfis e convites e define o **administrador** (o primeiro usuário) | Sempre, uma vez, **depois** de criar o primeiro usuário (Parte 7) |
| 7 | `tratamento-unico.sql` | Impede no banco o mesmo animal ter dois tratamentos ativos | Opcional. Rode antes a consulta de duplicados que está no arquivo |
| 8 | `seguranca-login.sql` | Fecha o banco: só usuários logados acessam | **Depois** de testar o login (Parte 7). Rode de novo sempre que um SQL novo criar tabela |

> O `seguranca-login.sql` pode ser rodado de novo quando quiser, inclusive depois de novos SQLs. Se rodar uma atualização que crie tabela nova, rode-o outra vez no final.
> O arquivo `midia-animais.sql` é antigo (fotos e vídeos no Supabase) e foi substituído. Ignore-o.

## Parte 4 – Pegar as chaves do Supabase

1. No Supabase, clique em **Connect** (ou **Project Settings → API Keys**).
2. Anote a **Project URL** (ex.: `https://abcdxyz.supabase.co`) e a **Publishable key** (começa com `sb_publishable_`).
3. Anote também a chave **secret** (começa com `sb_secret_`, na mesma tela em *API Keys*). Ela é usada **só no servidor**, para criar usuários, enviar convites e recuperar senhas, e vai na variável `SUPABASE_SERVICE_ROLE_KEY`. Ela dá acesso total ao banco: **nunca** coloque `NEXT_PUBLIC_` no nome, nunca a envie ao GitHub e nunca a mostre em print ou conversa.

## Parte 5 – Conta do imgbb (fotos)

1. Crie uma conta grátis em **imgbb.com** e faça login.
2. Abra **api.imgbb.com** e clique em **Get API key**. Copie a chave.
3. Guarde-a: ela vai na variável `IMGBB_API_KEY` (Parte 6). **É secreta**, não a coloque no código nem no GitHub.

Como as fotos funcionam: no cadastro do animal, o sistema reduz cada foto no navegador (maior lado 1600 px), envia ao imgbb pelo servidor e salva **só o link** no banco. Observações:
- Quem tiver o link consegue ver a foto (ela não é privada). Não envie fotos de documentos ou de pessoas.
- Remover a foto no sistema tira ela do cadastro, mas o arquivo continua no imgbb. O link para apagá-la de lá fica salvo em `animal_fotos.delete_url`.
- Aceita JPG, PNG, WEBP e GIF. Fotos HEIC do iPhone precisam ser convertidas antes.

## Parte 6 – Publicar o site (Vercel)

1. Entre em **vercel.com** com o GitHub e clique em **Add New → Project**.
2. Escolha o seu fork do SIGOA e clique em **Import**. Deixe **Root Directory** em branco (o framework aparece como Next.js).
3. Abra **Environment Variables** e cadastre as variáveis (nome exatamente como abaixo, sem espaços ou aspas nos valores):

| Nome | Valor | Obrigatória |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL (Parte 4) | Sim |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Chave `sb_publishable_...` (Parte 4) | Sim |
| `IMGBB_API_KEY` | Chave do imgbb (Parte 5) | Para fotos |
| `CRON_SECRET` | Uma senha longa qualquer (16+ letras e números), inventada por você. A Vercel a envia sozinha nas tarefas diárias | **Sim**: sem ela os avisos de castração não são enviados |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave `sb_secret_...` (Parte 4). Só no servidor | Sim (usuários, convites, recuperar senha) |
| `SITE_URL` | Endereço do site, ex.: `https://nome-do-projeto.vercel.app` (usado nos links dos e-mails) | Sim |
| `NOME_ONG` | Nome da ONG, usado nos e-mails | Para e-mail |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Dados do e-mail que envia os avisos, convites e recuperação de senha (veja a Parte 7-B) | Sim, para convites e recuperar senha |
| `EMAIL_REMETENTE` | Ex.: `"SIGOA <email-da-ong@gmail.com>"` | Para e-mail |
| `EMAIL_GESTOR` | E-mail(s) da gestão, separados por vírgula | Para e-mail |

   Dica: dá para colar o conteúdo inteiro do seu `.env.local` no primeiro campo de nome e a Vercel separa as variáveis.
4. Clique em **Deploy** e aguarde cerca de 2 minutos. O site ganha um endereço como `https://nome-do-projeto.vercel.app`.
5. **Variáveis novas só valem em um novo deploy**: depois de mudar qualquer uma, vá em *Deployments → … → Redeploy*.

## Parte 7 – Criar o primeiro usuário e fechar o banco

1. No Supabase: **Authentication → Users → Add user → Create new user**. Digite e-mail e senha e marque **Auto Confirm User**.
2. Em **Authentication → Sign In / Providers**, desligue **Allow new users to sign up**, para que só quem você criar consiga entrar.
3. Em **Authentication → URL Configuration**, coloque o endereço do site em **Site URL** e, em **Redirect URLs**, o mesmo endereço seguido de `/**`.
4. Abra o site, faça login e confira as telas.
5. Funcionando, rode o `usuarios-admin.sql` (Parte 3, ordem 5). **O primeiro usuário vira administrador.**
6. Depois rode o `seguranca-login.sql` (Parte 3, ordem 7) e teste o login de novo.
7. Faça login no site: o menu lateral deve mostrar **Usuários** (só o administrador vê).

**Novos usuários:** o administrador abre **Usuários** e escolhe uma das opções:
- **Convidar por e-mail**: a pessoa recebe um link único (vale 7 dias e só funciona uma vez) para escolher nome, usuário e senha.
- **Criar usuário agora**: o administrador define usuário, e-mail e senha inicial.

Todo usuário (que não é administrador) vê e edita tudo, **menos** criar ou remover usuários. O login aceita **usuário ou e-mail**. Quem já está logado troca a senha em **Alterar minha senha**.

## Parte 7-B – Configurar o envio de e-mails (uma vez por instalação)

O sistema envia **todos** os e-mails (recuperação de senha, convites e lembrete de castração) por **uma única conta de e-mail da ONG**. Quem instala o sistema configura isso **uma vez**. Os usuários não configuram nada.

1. Escolha o e-mail que vai enviar (ex.: `email-da-ong@gmail.com`).
2. No Gmail: ative a **verificação em duas etapas** e crie uma **senha de app** em `myaccount.google.com/apppasswords` (16 letras, use sem espaços).
3. Na Vercel (*Settings → Environment Variables*), cadastre em **Production**:
   - `SMTP_HOST` = `smtp.gmail.com`
   - `SMTP_PORT` = `587`
   - `SMTP_USER` = o e-mail que envia
   - `SMTP_PASS` = a senha de app
   - `EMAIL_REMETENTE` = `"SIGOA <email-da-ong@gmail.com>"`
   - `SITE_URL` = o endereço do site
4. Faça **Redeploy** (variáveis novas só valem em um novo deploy).
5. Cadastre também `EMAIL_GESTOR` (e-mail da pessoa responsável da ONG; vários separados por vírgula), `NOME_ONG` e `CRON_SECRET` (Parte 6).
6. Teste: na tela de login, clique em **Esqueci a senha** e informe um e-mail cadastrado. Confira a caixa de entrada e o spam.

### Avisos de castração por e-mail
Para todo animal **adotado e ainda não castrado**, o adotante (se tiver e-mail cadastrado) e a pessoa responsável da ONG (`EMAIL_GESTOR`) recebem o **mesmo e-mail**, com botões para **Google Agenda** e **Outlook** e o arquivo `.ics`, em três momentos:
1. **Assim que o animal é adotado** (ao mover o card para *Adotado*).
2. **2 semanas antes** da data prevista de castração.
3. **No dia** da data prevista.

O de 2 semanas e o do dia são enviados por uma tarefa automática diária da Vercel (`/api/avisos-castracao`, às 8h de Brasília). Cada aviso é enviado uma única vez. Se o animal for castrado (marque *Castrado* no cadastro) antes da data, os avisos param. Para depender só do `vercel.json` já incluído no código, não é preciso configurar mais nada além das variáveis acima e do `SUPABASE_SERVICE_ROLE_KEY`.

Observações:
- Se cada ONG tem a sua própria instalação (Parte 10), cada uma configura o seu e-mail.
- O Gmail limita os envios diários (em torno de 500), suficiente para uma ONG. No começo os e-mails podem cair no **spam**.
- Se a senha do e-mail mudar, atualize `SMTP_PASS` e faça Redeploy.
- Alternativa ao Gmail: Resend, Brevo ou Mailgun (planos grátis) funcionam com as mesmas variáveis `SMTP_*` e permitem usar um endereço com o domínio da ONG.
- Se o SMTP não estiver configurado, os convites ainda são criados e a tela mostra o link para o administrador copiar e enviar.

## Parte 8 – Domínio próprio (opcional)

**Opção grátis: trocar o nome do endereço da Vercel.** Em *Project → Settings → Domains*, edite o endereço `.vercel.app` para um nome mais curto (ex.: `sigoa-minhaong.vercel.app`), se estiver disponível.

**Opção com domínio próprio** (ex.: `sigoa.minhaong.org.br`):
1. Compre ou use um domínio seu (ex.: Registro.br para `.com.br` e `.org.br`, cerca de R$ 40 por ano; ou outro registrador).
2. Na Vercel: *Project → Settings → Domains → Add* e digite o domínio.
3. A Vercel mostra os registros DNS a criar (normalmente um `A` e/ou um `CNAME`). Copie os valores **exatamente como a Vercel mostrar**.
4. No painel do registrador, abra a zona DNS e crie esses registros. A propagação leva de minutos a algumas horas. A Vercel emite o HTTPS sozinha.
5. Volte ao Supabase (*Authentication → URL Configuration*) e troque o **Site URL** e os **Redirect URLs** pelo domínio novo. Sem isso, o login pode falhar.

## Parte 9 – Impedir que o sistema seja desligado

- **Banco (Supabase):** no plano grátis, o projeto é pausado após 7 dias sem uso. O arquivo `vercel.json` do código já agenda duas tarefas **diárias**: `/api/manter-ativo` (banco) e `/api/avisos-castracao` (e-mails de castração). A primeira chama, que consulta a função criada pelo `manter-ativo.sql`. Para funcionar: (1) rode o `manter-ativo.sql`; (2) faça o deploy de produção; (3) opcionalmente cadastre `CRON_SECRET` (a Vercel envia a senha sozinha nas chamadas agendadas). Para conferir: *Vercel → Project → Settings → Cron Jobs* (deve listar a tarefa; o botão **Run** executa na hora) ou abra `https://SEU-SITE/api/manter-ativo` (se tiver `CRON_SECRET`, o navegador receberá "Não autorizado", o que é esperado).
- **Site (Vercel):** a Vercel não desliga sites por inatividade; o site responde sempre. A primeira visita depois de um tempo parado pode levar 1 ou 2 segundos a mais.
- No plano grátis da Vercel, tarefas agendadas rodam no máximo uma vez por dia, o que basta. Se o banco chegar a ser pausado, abra o painel do Supabase e clique em **Restore**.

## Parte 10 – Usar vários bancos (uma ONG por banco)

O banco usado por cada site é definido **só pelas variáveis de ambiente**. Por isso, não é preciso copiar o código nem criar outro repositório:

1. Cada ONG cria o **seu** projeto no Supabase (de preferência na conta dela) e executa as Partes 2, 3, 4 e 7.
2. Na Vercel, crie **um projeto para cada ONG**, importando o **mesmo repositório** (Parte 6), cada um com as variáveis da respectiva ONG (`NEXT_PUBLIC_SUPABASE_*`, `IMGBB_API_KEY`, e-mail, `NOME_ONG`).
3. Cada projeto recebe seu próprio endereço (ou domínio, Parte 8). Quando o código for atualizado no GitHub, todos os sites se atualizam juntos.
4. Os usuários de cada ONG são criados em *Authentication → Users* **do banco dela**; os dados nunca se misturam.

Para **trocar o banco de um site já no ar**: crie o projeto novo no Supabase (Partes 2 e 3), troque `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` na Vercel e faça *Redeploy*. Os dados do banco antigo **não** são copiados automaticamente.

Para **rodar no seu computador com outro banco**: copie `.env.example` para `.env.local`, preencha com as chaves desejadas e rode `npm run dev` (reinicie ao mudar o arquivo). Abra sempre `http://localhost:3000`.

> Cada conta grátis do Supabase mantém 2 projetos ativos. Para mais ONGs, cada uma deve usar a sua conta. Veja também o tutorial no topo de `utils/supabase/config.ts`.

## Parte 11 – Atualizar o sistema

- Se você usa o repositório original, a Vercel publica sozinha a cada alteração.
- Se usa um fork, clique em **Sync fork** no GitHub e a Vercel publica de novo.
- Se a atualização trouxer um arquivo SQL novo em `banco-de-dados/`, rode-o no SQL Editor de **cada** banco e depois rode o `seguranca-login.sql` outra vez.
- Depois de baixar código novo no computador, rode `npm install` (a pasta `node_modules` não vai para o GitHub).

## Parte 12 – Conferência final

- [ ] Abrir o site em janela anônima: só aparece a tela de login.
- [ ] Entrar, ver o menu **Usuários** (administrador) e enviar um convite de teste.
- [ ] Na tela de login, **Esqueci a senha** envia o e-mail de recuperação.
- [ ] Entrar, cadastrar um animal com uma foto e vê-la na janela de detalhes.
- [ ] Mover um animal não castrado para **Adotado** em Adoções e conferir o e-mail (veja também o spam).
- [ ] *Vercel → Settings → Cron Jobs*: as tarefas `/api/manter-ativo` e `/api/avisos-castracao` aparecem e executam sem erro (botão **Run**).
- [ ] Cadastrar um animal com foto, escolher a foto de **capa** (⭐) e vê-la no card no lugar do emoji.
- [ ] Ao cadastrar um animal, os campos espécie, raça e cor sugerem itens enquanto você digita, e dá para cadastrar um novo.
- [ ] Datas futuras e anteriores a 30 anos atrás são recusadas.
- [ ] Uma foto adicionada ao animal aparece como capa no cartão.
- [ ] Painel geral mostra os números e o gráfico de animais por raça.
- [ ] O arquivo `.env.local` **não** está no GitHub.

## Problemas comuns

| Sintoma | Causa provável e solução |
|---|---|
| Aviso "rode o arquivo fotos-animais.sql" | Falta a tabela das fotos. Rode o `fotos-animais.sql`. |
| "Envio de fotos não configurado" | Falta `IMGBB_API_KEY` na Vercel. Cadastre e faça *Redeploy*. |
| Login não funciona no site, mas funciona no computador | Falta o endereço do site em *Authentication → URL Configuration* ou as variáveis estão erradas. |
| Telas vazias depois do `seguranca-login.sql` | Você não está logado ou o usuário não existe nesse banco. |
| E-mail não chega | Veja `GUIA-EMAIL-CASTRACAO.md`: use senha de app, confira `EMAIL_GESTOR` e o spam. |
| "A recuperação de senha ainda não foi configurada" | Falta `SUPABASE_SERVICE_ROLE_KEY` e/ou as variáveis `SMTP_*` na Vercel. Cadastre (Parte 7-B) e faça *Redeploy*. |
| "Falta configurar SUPABASE_SERVICE_ROLE_KEY" na tela Usuários | A variável não existe no `.env.local` (computador) ou na Vercel. Cadastre e reinicie o servidor / faça Redeploy. |
| Convite dá erro de permissão | A chave em `SUPABASE_SERVICE_ROLE_KEY` não é a **secret**. Troque pela `sb_secret_...`. |
| Link do convite ou de recuperação "inválido ou expirou" | O link vale uma vez só (convite: 7 dias). Peça um novo. |
| Espécie, raça ou cor não sugere nada / não cadastra | Rode o `atualizacao-v9.sql` (Parte 3) e depois o `seguranca-login.sql`. Sem ele o campo ainda funciona, mas usa só o que já existe nos animais. |
| Foto não salva, com a mensagem "falta a variável IMGBB_API_KEY" | A chave do imgbb não está na Vercel (só no `.env.local`, que não vai para o site). Em *Settings → Environment Variables*, adicione `IMGBB_API_KEY` com a chave do imgbb, marque **Production** (e Preview, se usar) e faça *Redeploy*. |
| Aviso "A foto de capa ainda não foi ativada" | Rode o `atualizacao-v8.sql` (Parte 3). |
| Aviso de 2 semanas / do dia não chega | Confira `CRON_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `SMTP_*` e `EMAIL_GESTOR` na Vercel, o Redeploy, e rode a tarefa em *Settings → Cron Jobs → Run*. O adotante precisa ter e-mail no cadastro (senão só a gestão recebe) e o animal precisa estar em *Adotado* e não castrado. |
| Projeto pausado no Supabase | Clique em **Restore** e confirme se o cron diário está ativo (Parte 9). |

Feito por Mateus Frantz Schmidt
