// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// ============================================================================
// ÚNICO LUGAR QUE DIZ "QUAL BANCO DE DADOS O SITE USA".
//
// TUTORIAL — COMO TROCAR O BANCO (ex.: outra ONG quer usar este sistema com
// o banco DELA, ou você quer um banco novo)
// ----------------------------------------------------------------------------
// O código NÃO muda. Só mudam duas variáveis de ambiente:
//
//   NEXT_PUBLIC_SUPABASE_URL                → endereço do projeto Supabase
//   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY    → chave pública "sb_publishable_..."
//
// PASSO A PASSO
//  1. Em supabase.com, crie um projeto novo (grátis).
//  2. No painel do projeto: botão "Connect" (ou Project Settings → API Keys)
//     e copie a "Project URL" e a chave "Publishable key" (sb_publishable_...).
//     NUNCA use a chave "secret" (sb_secret_...) aqui.
//  3. Crie as tabelas: no Supabase abra "SQL Editor" → "New query", cole o
//     conteúdo dos arquivos 01, 02, 03, 04 e 05 da pasta  banco-de-dados/  (um
//     por vez, nessa ordem) e clique em Run em cada um. O 07 é opcional.
//     A explicação de cada arquivo está em banco-de-dados/LEIA-ME.md.
//  4. Crie o primeiro usuário: Authentication → Users → "Add user" (e-mail e
//     senha, marque "Auto Confirm User"). Depois vá em Authentication →
//     Sign In / Providers e DESLIGUE "Allow new users to sign up", para que
//     só pessoas que você criar consigam entrar. Em seguida rode o arquivo 06.
//  5. Feche o banco para visitantes: SQL Editor → cole o conteúdo de
//     banco-de-dados/08-seguranca-login.sql e clique em Run.
//  6. Coloque o endereço e a chave do passo 2 em:
//       • No seu computador: arquivo  .env.local  na pasta do projeto
//           NEXT_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
//           NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
//         (depois pare e rode de novo o  npm run dev)
//       • Na internet (Vercel): Project → Settings → Environment Variables,
//         edite as mesmas duas variáveis e faça um novo Deploy.
//     Modelo dos nomes em  .env.example .
//
// Pronto: o mesmo site passa a ler e gravar no banco novo, e quem entra é
// quem estiver cadastrado em Authentication → Users DAQUELE banco.
// ============================================================================

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL as string
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY as string

if (!SUPABASE_URL || !SUPABASE_KEY) {
  throw new Error(
    'Faltam as variáveis NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. ' +
      'Veja o tutorial no topo de utils/supabase/config.ts e o arquivo .env.example.'
  )
}
