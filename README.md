# SIGOA — Sistema Integrado de Gestão para ONGs de Animais

Sistema web gratuito e de código aberto para ONGs de resgate de animais.
**Feito por Mateus Frantz Schmidt.**

## O que faz

- **Cadastro de animais**, com doenças/deficiências, castração (a data prevista é calculada sozinha) e **histórico médico**
- **Controle clínico** (kanban arrastável)
- **Adoções** (kanban arrastável), com vínculo de adotante e lembrete de castração
- **Pessoas** (cadastro único com um ou mais cargos: adotante, fornecedor...)
- **Login obrigatório**: só usuários criados pelo administrador acessam
- Funciona no computador e no celular

## Tecnologia

Next.js (App Router) · TypeScript · Supabase (PostgreSQL + login) · hospedagem gratuita na Vercel.

## Como usar com o SEU banco de dados

1. Crie um projeto grátis em [supabase.com](https://supabase.com).
2. No SQL Editor do Supabase, cole e execute `banco-de-dados/instalar-banco.sql`.
3. Em *Authentication → Users → Add user*, crie seu usuário (marque *Auto Confirm User*) e, em *Sign In / Providers*, desligue *Allow new users to sign up*.
4. No SQL Editor, execute `banco-de-dados/seguranca-login.sql` (fecha o banco para visitantes).
5. Baixe este código, copie `.env.example` para `.env.local` e preencha com a *Project URL* e a chave *publishable* (`sb_publishable_...`) do seu projeto. **Nunca use a chave `secret`.**
6. Rode:
   ```bash
   npm install
   npm run dev
   ```
   e abra `http://localhost:3000`.
7. Para colocar na internet: importe o repositório na [Vercel](https://vercel.com) e cadastre as mesmas duas variáveis de ambiente.

O tutorial detalhado de como trocar o banco está no topo do arquivo `utils/supabase/config.ts`.

## Segurança

- Não envie o arquivo `.env.local` para o GitHub (já está no `.gitignore`).
- Rode o `seguranca-login.sql` antes de divulgar o endereço do site.
- Crie senhas fortes e desligue o cadastro aberto de usuários.

## Licença

[MIT](LICENSE) — você pode usar, copiar e modificar livremente, mantendo o aviso de autoria.
