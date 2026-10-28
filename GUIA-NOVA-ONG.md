# SIGOA – Como colocar o sistema no ar para uma nova ONG

Cada ONG tem **o seu próprio site e o seu próprio banco de dados**. O código é o mesmo (este repositório); só mudam as chaves de acesso. Os dados de uma ONG nunca se misturam com os de outra.

**Você vai precisar de:** conta no GitHub, conta na Vercel (grátis, entre com o GitHub) e conta no Supabase (grátis). Tempo estimado: 20 a 30 minutos.

---

## Parte 1 – Criar o banco de dados (Supabase)

1. Entre em **supabase.com** e faça login.
2. Clique em **New project**.
3. Escolha um nome (ex.: `sigoa-nome-da-ong`), crie uma **senha do banco** (guarde em local seguro) e escolha a região mais próxima (ex.: South America – São Paulo).
4. Aguarde 1 a 2 minutos até o projeto ficar pronto.

## Parte 2 – Criar as tabelas

1. No menu do Supabase, abra **SQL Editor** e clique em **New query**.
2. Abra o arquivo `banco-de-dados/instalar-banco.sql` do repositório, copie **todo** o conteúdo, cole no editor e clique em **Run**.
3. Deve aparecer "Success". As tabelas foram criadas.

> Não rode ainda o `seguranca-login.sql`. Ele fica para a Parte 5.

## Parte 3 – Pegar as chaves de acesso

1. No Supabase, vá em **Settings → API** (ou **Project Settings → API Keys**).
2. Anote duas informações:
   - **Project URL** (ex.: `https://abcdxyz.supabase.co`)
   - **Publishable key**, a chave que começa com `sb_publishable_`
3. **Nunca use** a chave `sb_secret_` nem a `service_role`. Elas dão acesso total ao banco e não podem ficar no site.

## Parte 4 – Publicar o site (Vercel)

1. Entre em **vercel.com** e clique em **Add New → Project**.
2. Escolha o repositório do SIGOA. Se for uma pessoa de fora, ela deve antes clicar em **Fork** no GitHub, para ter uma cópia própria do código.
3. Deixe **Root Directory** em branco.
4. Abra **Environment Variables** e adicione:
   - `NEXT_PUBLIC_SUPABASE_URL` = a Project URL da Parte 3
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` = a chave `sb_publishable_` da Parte 3

   (Use exatamente os mesmos nomes que aparecem no arquivo `.env.example`.)
5. Clique em **Deploy** e aguarde cerca de 2 minutos.
6. A Vercel mostra o endereço do site (ex.: `https://sigoa-ong-a.vercel.app`). Para trocar o nome, vá em **Settings → Domains**.

## Parte 5 – Criar o primeiro usuário e fechar o banco

1. No Supabase, vá em **Authentication → Users → Add user → Create new user**.
2. Digite e-mail e senha e marque **Auto Confirm User**. Clique em **Create user**.
3. Abra o site, faça login e confira se as telas carregam.
4. Funcionando, volte ao **SQL Editor**, rode o conteúdo de `banco-de-dados/seguranca-login.sql`. A partir daí, só quem está logado consegue ler ou alterar os dados.
5. No Supabase, vá em **Authentication → URL Configuration** e coloque o endereço do site (da Parte 4) em **Site URL**.

## Parte 6 – Conferir

- Abra o site em uma janela anônima: deve aparecer só a tela de login.
- Entre, cadastre um animal de teste e veja se ele aparece em **Animais** e no **Painel geral**.
- Entregue o endereço do site e o login para a ONG. Para novos usuários, repita o passo 1 e 2 da Parte 5.

---

## Atualizações do código

- Quando o repositório original receber melhorias, quem usa o projeto original (não um fork) já recebe tudo sozinho: a Vercel publica de novo a cada alteração.
- Quem usa um fork atualiza em **Sync fork** no GitHub, e a Vercel publica de novo.
- As tabelas só mudam se a atualização trouxer um arquivo SQL novo em `banco-de-dados/`. Nesse caso, rode esse arquivo no SQL Editor da ONG.

## Cuidados

- **Plano grátis do Supabase:** o projeto pausa depois de 7 dias sem uso. Para reativar, abra o painel e clique em **Restore**.
- Cada conta grátis do Supabase pode ter 2 projetos ativos. Se você gerencia várias ONGs, peça que cada uma crie o projeto na própria conta.
- Nunca coloque senhas ou chaves secretas no GitHub. O arquivo `.env.local` já está protegido pelo `.gitignore`.
- Guarde a senha do banco e o login de administrador em um gerenciador de senhas.

Feito por Mateus Frantz Schmidt
