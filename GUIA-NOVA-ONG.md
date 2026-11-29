# SIGOA — Guia de instalação (passo a passo para qualquer pessoa)

Este guia leva uma ONG **do zero até o sistema funcionando na internet**, com o **seu próprio banco de dados**, fotos, e-mails de aviso e proteção contra desligamento por falta de uso. **Não é preciso saber programar**: basta seguir os passos na ordem, copiando e colando.

⏱️ **Tempo estimado:** de 40 a 60 minutos.
💰 **Custo:** R$ 0 (todos os serviços usados têm plano gratuito).

> ⚖️ **Sobre a licença:** o SIGOA pode ser usado de graça por ONGs e protetores **sem alterar o código**. Tudo o que você precisa configurar é feito por **variáveis, painéis e arquivos SQL**, como neste guia. Alterar o código, copiá-lo para outro projeto, vender ou oferecer o sistema como serviço exige autorização do autor. Leia o arquivo [LICENSE](LICENSE).

---

## Antes de começar

### O que você vai precisar
Crie uma conta gratuita em cada serviço abaixo (guarde os e-mails e senhas em local seguro):

| Serviço | Para que serve | Site |
|---|---|---|
| **GitHub** | Guarda o código do sistema | github.com |
| **Supabase** | Guarda os dados (animais, pessoas...) e controla o login | supabase.com |
| **Vercel** | Coloca o sistema no ar, 24 horas por dia | vercel.com |
| **imgbb** | Guarda as fotos dos animais | imgbb.com |
| **Gmail** (opcional) | Envia os e-mails de aviso, convite e recuperação de senha | gmail.com |

### Palavras que aparecem neste guia

| Palavra | O que significa |
|---|---|
| **Banco de dados** | O "caderno" digital onde o sistema guarda tudo |
| **SQL** | Texto pronto que você cola no Supabase para criar as tabelas do banco. Você não precisa entendê-lo |
| **Chave** | Uma "senha" que liga um serviço a outro. **Nunca** mostre suas chaves em prints, conversas ou redes sociais |
| **Variável de ambiente** | Um campo (nome + valor) onde você coloca as chaves, na Vercel. É assim que o sistema sabe qual banco usar |
| **Deploy / Redeploy** | Publicar (ou publicar de novo) o sistema. Depois de mudar uma variável, é preciso fazer um *Redeploy* |
| **Fork** | Sua própria cópia do código no GitHub |

### Como as peças se encaixam
GitHub (código) → Vercel (site no ar) → Supabase (dados e login) → imgbb (fotos) → Gmail (e-mails).

---

## Parte 1 — Pegar o código

1. Entre no **GitHub** e abra o repositório do SIGOA.
2. Clique em **Fork** (canto superior direito) e confirme. Isso cria **a sua cópia**, que é a que você vai publicar.
3. *(Só se quiser rodar no seu computador)* clique em **Code → Download ZIP**.

## Parte 2 — Criar o banco de dados (Supabase)

1. Entre em **supabase.com**, faça login e clique em **New project**.
2. Dê um nome (ex.: `sigoa-nome-da-ong`).
3. Crie uma **senha do banco** e guarde-a.
4. Em *Region*, escolha **South America (São Paulo)**.
5. Clique em **Create new project** e aguarde 1 a 2 minutos, até o painel abrir.

## Parte 3 — Criar as tabelas (arquivos SQL)

Na pasta `banco-de-dados/` do código há **8 arquivos numerados**. Cada um faz **uma coisa** (a explicação completa está em [`banco-de-dados/LEIA-ME.md`](banco-de-dados/LEIA-ME.md)).

**Para cada arquivo, faça sempre assim:**
1. No Supabase, clique em **SQL Editor** (menu da esquerda) e depois em **New query**.
2. Abra o arquivo, copie **todo** o texto e cole na janela.
3. Clique em **Run**. Deve aparecer **Success**.

**Agora, rode estes cinco, nesta ordem:**

| Nº | Arquivo | O que faz |
|---|---|---|
| 1 | `01-tabelas-principais.sql` | Cria as tabelas: animais, pessoas, adoções, tratamentos e histórico médico |
| 2 | `02-fotos-animais.sql` | Permite guardar fotos e escolher a foto de capa |
| 3 | `03-avisos-castracao.sql` | Registra os e-mails de castração enviados, para não repetir |
| 4 | `04-listas-especie-raca-cor.sql` | Cria as listas de espécie, raça e cor (sugestão ao digitar) e os emojis |
| 5 | `05-manter-ativo.sql` | Evita que o banco gratuito seja pausado |

**Os outros três ficam para depois** (Parte 7): o `06` (usuários), o `07` (opcional) e o `08` (segurança).

> 💡 Todos os arquivos podem ser rodados de novo sem problema: nada é apagado nem duplicado.

## Parte 4 — Pegar as chaves do Supabase

1. No Supabase, clique em **Connect** (ou em *Project Settings → API Keys*).
2. Copie e guarde, em um bloco de notas:
   - a **Project URL** (ex.: `https://abcdxyz.supabase.co`);
   - a chave **Publishable** (começa com `sb_publishable_`);
   - a chave **Secret** (começa com `sb_secret_`).
3. ⚠️ A chave **Secret** dá acesso total ao banco. Ela vai **somente** na variável `SUPABASE_SERVICE_ROLE_KEY`, **nunca** com `NEXT_PUBLIC_` no nome, nunca no GitHub e nunca em print ou conversa.

## Parte 5 — Conta do imgbb (fotos)

1. Crie uma conta grátis em **imgbb.com** e faça login.
2. Abra **api.imgbb.com**, clique em **Get API key** e copie a chave. Ela vai na variável `IMGBB_API_KEY` (Parte 6). **É secreta.**

Como as fotos funcionam:
- O sistema reduz cada foto, envia ao imgbb e guarda no banco só o **link**.
- Quem tiver o link consegue ver a foto. **Não envie fotos de documentos nem de pessoas.**
- Aceita JPG, PNG, WEBP e GIF (**não aceita vídeos**). Fotos HEIC do iPhone precisam ser convertidas antes.
- Remover a foto no sistema a tira do cadastro, mas o arquivo continua no imgbb.

## Parte 6 — Publicar o site (Vercel)

1. Entre em **vercel.com** com a sua conta do GitHub e clique em **Add New → Project**.
2. Escolha o **seu fork** do SIGOA e clique em **Import**. Deixe *Root Directory* em branco.
3. Abra **Environment Variables** e cadastre as variáveis abaixo. Escreva os nomes **exatamente** como estão, sem espaços e sem aspas nos valores.

| Nome | O que colocar | Obrigatória? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | A *Project URL* (Parte 4) | Sim |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | A chave `sb_publishable_...` (Parte 4) | Sim |
| `SUPABASE_SERVICE_ROLE_KEY` | A chave `sb_secret_...` (Parte 4) | Sim |
| `SITE_URL` | O endereço do site, ex.: `https://nome-do-projeto.vercel.app` | Sim |
| `IMGBB_API_KEY` | A chave do imgbb (Parte 5) | Sim, para fotos |
| `CRON_SECRET` | Uma senha longa inventada por você (16+ letras e números) | Sim, para os avisos de castração |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Dados do e-mail que envia (Parte 8) | Sim, para convites, recuperar senha e avisos |
| `EMAIL_REMETENTE` | Ex.: `"SIGOA <email-da-ong@gmail.com>"` | Sim, para e-mails |
| `EMAIL_GESTOR` | E-mail da pessoa responsável da ONG (vários, separados por vírgula) | Recomendado |
| `NOME_ONG` | Nome da ONG, que aparece nos e-mails | Recomendado |

   💡 *Dica:* dá para colar o conteúdo inteiro do seu arquivo `.env.local` no primeiro campo de nome, e a Vercel separa as variáveis sozinha.

4. Clique em **Deploy** e aguarde cerca de 2 minutos. O site ganha um endereço como `https://nome-do-projeto.vercel.app`.
5. ⚠️ **Variável nova ou alterada só vale depois de um novo deploy:** vá em *Deployments → ⋯ → Redeploy*.

## Parte 7 — Criar o primeiro usuário e trancar o banco

1. No Supabase: **Authentication → Users → Add user → Create new user**. Digite e-mail e senha e marque **Auto Confirm User**.
2. Em **Authentication → Sign In / Providers**, desligue **Allow new users to sign up**. Assim só entra quem você criar.
3. Em **Authentication → URL Configuration**, coloque o endereço do site em **Site URL** e, em **Redirect URLs**, o mesmo endereço seguido de `/**`.
4. Abra o site, faça login e confira se as telas abrem.
5. Rode o arquivo **`06-usuarios-e-convites.sql`** (como na Parte 3). **O primeiro usuário vira administrador.**
6. *(Opcional, recomendado)* rode o **`07-um-tratamento-por-animal.sql`**. Leia as instruções que estão no começo do arquivo.
7. Por último, rode o **`08-seguranca-login.sql`**. Ele **tranca o banco**: só quem fez login acessa os dados. Teste o login de novo.
8. No menu do site deve aparecer **Usuários** (só o administrador vê).

**Como criar novos usuários:** o administrador abre **Usuários** e escolhe:
- **Convidar por e-mail:** a pessoa recebe um link único (vale 7 dias e só funciona uma vez) para escolher nome, usuário e senha.
- **Criar usuário agora:** o administrador define usuário, e-mail e senha inicial.

Todo usuário que não é administrador vê e edita tudo, **menos** criar ou remover usuários. O login aceita **usuário ou e-mail**, e há o botão 👁 **Ver** para conferir a senha digitada. Quem já entrou troca a senha em **Alterar minha senha**.

## Parte 8 — E-mails (convite, recuperar senha e avisos de castração)

O sistema envia **todos** os e-mails por **uma única conta de e-mail da ONG**. Quem instala configura isso **uma vez**; os usuários não configuram nada.

1. Escolha o e-mail que vai enviar (ex.: `email-da-ong@gmail.com`).
2. No Gmail, ative a **verificação em duas etapas** e crie uma **senha de app** em `myaccount.google.com/apppasswords` (16 letras, use sem espaços).
3. Na Vercel (*Settings → Environment Variables*), cadastre em **Production**:
   - `SMTP_HOST` = `smtp.gmail.com`
   - `SMTP_PORT` = `587`
   - `SMTP_USER` = o e-mail que envia
   - `SMTP_PASS` = a senha de app
   - `EMAIL_REMETENTE` = `"SIGOA <email-da-ong@gmail.com>"`
   - `EMAIL_GESTOR`, `NOME_ONG` e `SITE_URL` (Parte 6)
4. Faça **Redeploy**.
5. **Teste:** na tela de login, clique em **Esqueci a senha**, informe um e-mail cadastrado e confira a caixa de entrada e o spam.

### Avisos de castração
Para todo animal **adotado e ainda não castrado**, o adotante (se tiver e-mail cadastrado) e a pessoa responsável da ONG recebem o **mesmo e-mail**, com botões para **Google Agenda** e **Outlook**, em três momentos:
1. **Assim que o animal é adotado** (ao mover o cartão para *Adotado*);
2. **2 semanas antes** da data prevista da castração;
3. **No dia** da castração.

O de 2 semanas e o do dia saem por uma tarefa automática diária (às 8h, horário de Brasília). Cada aviso é enviado uma única vez, e para quando o animal é marcado como *Castrado*. Mais detalhes em [GUIA-EMAIL-CASTRACAO.md](GUIA-EMAIL-CASTRACAO.md).

Observações:
- O Gmail limita os envios diários (cerca de 500), o que basta para uma ONG. No começo os e-mails podem cair no **spam**.
- Se a senha do e-mail mudar, atualize `SMTP_PASS` e faça Redeploy.
- Alternativa ao Gmail: Resend, Brevo ou Mailgun (planos grátis) usam as mesmas variáveis `SMTP_*`.
- Sem e-mail configurado, os convites ainda são criados e a tela mostra o link para o administrador copiar e enviar.

## Parte 9 — Endereço próprio (opcional)

**Grátis:** em *Vercel → Project → Settings → Domains*, edite o endereço `.vercel.app` para um nome mais curto (ex.: `sigoa-minhaong.vercel.app`), se estiver disponível.

**Com domínio próprio** (ex.: `sigoa.minhaong.org.br`):
1. Compre ou use um domínio seu (ex.: Registro.br, cerca de R$ 40 por ano).
2. Na Vercel: *Settings → Domains → Add* e digite o domínio.
3. A Vercel mostra os registros DNS a criar. Copie os valores **exatamente como aparecem**.
4. No painel do registrador, crie esses registros. Pode levar de minutos a algumas horas. O cadeado (HTTPS) é automático.
5. Volte ao Supabase (*Authentication → URL Configuration*) e troque o **Site URL** e os **Redirect URLs** pelo domínio novo. Sem isso o login pode falhar.

## Parte 10 — Impedir que o sistema seja desligado

- **Banco:** no plano grátis, o Supabase pausa o projeto depois de 7 dias sem uso. O sistema já vem com duas tarefas automáticas **diárias**: uma mantém o banco ativo e a outra envia os avisos de castração. Para funcionar: rode o `05-manter-ativo.sql`, cadastre o `CRON_SECRET` e faça o deploy.
- **Conferir:** *Vercel → Project → Settings → Cron Jobs* deve listar `/api/manter-ativo` e `/api/avisos-castracao`. O botão **Run** executa na hora.
- **Site:** a Vercel não desliga sites por inatividade. A primeira visita depois de muito tempo parado pode demorar 1 ou 2 segundos a mais.
- **Se o banco for pausado:** abra o painel do Supabase e clique em **Restore**.

## Parte 11 — Várias ONGs, cada uma com o seu banco

O banco usado por cada site é definido **só pelas variáveis de ambiente**; o código é o mesmo, sem alterações.
1. Cada ONG cria o **seu** projeto no Supabase (de preferência na conta dela) e segue as Partes 2, 3, 4 e 7.
2. Na Vercel, crie **um projeto para cada ONG** com o mesmo repositório (Parte 6) e as variáveis da respectiva ONG.
3. Os usuários de cada ONG ficam no banco dela; os dados nunca se misturam.

Para **trocar o banco de um site que já está no ar**: crie o banco novo (Partes 2 e 3), troque `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (e a `SUPABASE_SERVICE_ROLE_KEY`) na Vercel e faça Redeploy. Os dados do banco antigo **não** são copiados.

Para **rodar no seu computador**: copie `.env.example` para `.env.local`, preencha, rode `npm install` e depois `npm run dev`, e abra `http://localhost:3000`.

> Cada conta grátis do Supabase mantém 2 projetos ativos. Para mais ONGs, cada uma deve usar a sua conta.

## Parte 12 — Receber atualizações do sistema

- Se você usa um fork, clique em **Sync fork** no GitHub; a Vercel publica de novo sozinha.
- Se a atualização trouxer um arquivo novo em `banco-de-dados/`, rode **só o arquivo novo** e depois o `08-seguranca-login.sql` outra vez.
- No computador, depois de baixar código novo, rode `npm install`.

## Parte 13 — Conferência final

- [ ] Abrir o site em janela anônima: aparece só a tela de login.
- [ ] Entrar e ver o menu **Usuários** (administrador).
- [ ] **Esqueci a senha** envia o e-mail de recuperação.
- [ ] Cadastrar um animal: espécie, raça e cor sugerem itens enquanto você digita, e dá para cadastrar um novo.
- [ ] Datas futuras e anteriores a 30 anos atrás são recusadas.
- [ ] Adicionar uma foto, marcar como **capa** (⭐) e vê-la no cartão no lugar do emoji.
- [ ] Mover um animal não castrado para **Adotado** e conferir o e-mail (veja também o spam).
- [ ] *Vercel → Settings → Cron Jobs*: as duas tarefas aparecem e rodam sem erro (**Run**).
- [ ] O Painel geral mostra os números e o gráfico de animais por raça.
- [ ] O arquivo `.env.local` **não** está no GitHub.

## Problemas comuns

| O que aparece | Causa provável e o que fazer |
|---|---|
| "Envio de fotos não configurado" ou "falta a variável IMGBB_API_KEY" | A chave do imgbb não está na Vercel. Em *Settings → Environment Variables*, adicione `IMGBB_API_KEY` e faça *Redeploy*. |
| Aviso "rode o arquivo 02-fotos-animais.sql" | Falta a tabela das fotos. Rode o `02`. |
| Espécie, raça ou cor não sugere nada | Rode o `04-listas-especie-raca-cor.sql` e depois o `08-seguranca-login.sql`. |
| Login funciona no computador, mas não no site | Falta o endereço do site em *Authentication → URL Configuration*, ou as variáveis estão erradas. |
| Telas vazias depois do `08` | Você não está logado, ou o usuário não existe nesse banco. |
| "A recuperação de senha ainda não foi configurada" | Faltam `SUPABASE_SERVICE_ROLE_KEY` e/ou `SMTP_*` na Vercel. Cadastre e faça Redeploy. |
| "Falta configurar SUPABASE_SERVICE_ROLE_KEY" na tela Usuários | A variável não existe no `.env.local` (computador) ou na Vercel. |
| Convite dá erro de permissão | A chave em `SUPABASE_SERVICE_ROLE_KEY` não é a **secret**. Use a `sb_secret_...`. |
| Link do convite ou de recuperação "inválido ou expirou" | O link vale uma vez só (convite: 7 dias). Peça um novo. |
| E-mail não chega | Veja o `GUIA-EMAIL-CASTRACAO.md`: use senha de app, confira `EMAIL_GESTOR` e o spam. |
| Aviso de 2 semanas ou do dia não chega | Confira `CRON_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`, `SMTP_*` e `EMAIL_GESTOR`, faça Redeploy e use **Run** em *Cron Jobs*. O animal precisa estar em *Adotado* e não castrado, e o adotante precisa ter e-mail. |
| Projeto pausado no Supabase | Clique em **Restore** e confirme as tarefas diárias (Parte 10). |
| Variável alterada e nada mudou | Faltou o **Redeploy**. |

---
© 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. Uso conforme o arquivo [LICENSE](LICENSE).
