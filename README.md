# SIGOA — Sistema Integrado de Gestão para ONGs de Animais

Sistema web gratuito e de código aberto para ONGs de resgate de animais.
**Feito por Mateus Frantz Schmidt.**

## O que faz

- **Painel geral** com dashboard (animais por raça, espécie, status, castração e adoções por mês)
- **Cadastro de animais**, com **fotos** (e foto de capa), status, doenças/deficiências, castração (a data prevista é calculada sozinha) e **histórico médico**, com pesquisa, filtros e páginas
- **Controle clínico** (kanban arrastável)
- **Adoções** (kanban arrastável), com vínculo de adotante e lembrete de castração
- **Pessoas** (cadastro único com um ou mais cargos: adotante, fornecedor...)
- **Avisos por e-mail** (adotante e gestão) sobre a castração: ao adotar, 2 semanas antes e no dia, com lembrete para Google Agenda e Outlook
- **Login obrigatório**: só usuários criados pelo administrador acessam
- Funciona no computador e no celular

## Tecnologia

Next.js (App Router) · TypeScript · Supabase (PostgreSQL + login) · fotos no imgbb · hospedagem gratuita na Vercel.

## Como usar com o SEU banco de dados

1. Crie um projeto grátis em [supabase.com](https://supabase.com).
2. No SQL Editor do Supabase, cole e execute `banco-de-dados/instalar-banco.sql`.
3. Em *Authentication → Users → Add user*, crie seu usuário (marque *Auto Confirm User*) e, em *Sign In / Providers*, desligue *Allow new users to sign up*.
4. Execute também `fotos-animais.sql`, `manter-ativo.sql`, `atualizacao-v8.sql`, `atualizacao-v9.sql` e `usuarios-admin.sql`, e por último `seguranca-login.sql` (fecha o banco para visitantes), todos em `banco-de-dados/`.
5. Baixe este código, copie `.env.example` para `.env.local` e preencha com a *Project URL* e a chave *publishable* (`sb_publishable_...`) do seu projeto. A chave `secret` vai **só** em `SUPABASE_SERVICE_ROLE_KEY` (servidor), nunca com `NEXT_PUBLIC_` e nunca no GitHub.
6. Rode:
   ```bash
   npm install
   npm run dev
   ```
   e abra `http://localhost:3000`.
7. Para colocar na internet: importe o repositório na [Vercel](https://vercel.com) e cadastre as mesmas duas variáveis de ambiente.

O passo a passo completo (fotos, e-mail, domínio próprio, vários bancos e como evitar que o sistema seja desligado) está em **[GUIA-NOVA-ONG.md](GUIA-NOVA-ONG.md)**. Para quem vai usar o sistema, veja **[GUIA-DE-USO.md](GUIA-DE-USO.md)**. O tutorial de troca de banco também está no topo de `utils/supabase/config.ts`.

## Segurança

- Não envie o arquivo `.env.local` para o GitHub (já está no `.gitignore`).
- Rode o `seguranca-login.sql` antes de divulgar o endereço do site.
- Crie senhas fortes e desligue o cadastro aberto de usuários.

## Licença

[MIT](LICENSE) — você pode usar, copiar e modificar livremente, mantendo o aviso de autoria.
