# SIGOA — Usuários, convites e "esqueci a senha"

## Como funciona
- **A primeira pessoa que criar conta no sistema vira Administrador.** Os demais são "Usuário": veem e fazem tudo, **menos criar usuários**.
- Administrador: menu **Usuários** → criar usuário na hora (usuário, e-mail, senha) ou **convidar por e-mail** (link único, vale 7 dias, usa uma vez só).
- Login: campo **Usuário ou e-mail** + senha. **Esqueci a senha** envia um link por e-mail para criar nova senha.

## O que fazer uma única vez
1. Supabase → SQL Editor: rode `banco-de-dados/06-usuarios-e-convites.sql`, depois **rode de novo** `banco-de-dados/08-seguranca-login.sql`.
2. (Opcional) `banco-de-dados/07-um-tratamento-por-animal.sql` — impede no banco o mesmo animal ter dois tratamentos ativos (rode primeiro a consulta de duplicados que está no arquivo).
3. Supabase → Project Settings → API Keys: copie a chave **secret** e coloque em `.env.local` e na Vercel como `SUPABASE_SERVICE_ROLE_KEY`. **Nunca** com `NEXT_PUBLIC_`, nunca no GitHub.
4. Defina também `SITE_URL` (endereço do site) e as variáveis de **SMTP** (precisam estar ativas para enviar "esqueci a senha" e convites).
5. Supabase → Authentication → desative "Allow new users to sign up" (só o administrador cria acessos).
6. Faça o deploy de novo (git add, commit, push).

## Controle clínico
- O mesmo animal não pode ter dois cartões ativos.
- Cartões em **Concluído** somem do quadro 24 horas depois.
