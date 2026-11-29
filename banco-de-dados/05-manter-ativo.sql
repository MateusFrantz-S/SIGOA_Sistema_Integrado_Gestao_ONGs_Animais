-- ============================================================================
-- SIGOA — Sistema Integrado de Gestão para ONGs de Animais
-- © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados.
-- Uso permitido somente conforme o arquivo LICENSE do projeto.
-- ============================================================================
--  ARQUIVO 5 DE 8 — MANTER O BANCO ATIVO
--
--  O QUE FAZ: o plano grátis do Supabase pausa o projeto depois de 7 dias sem
--  uso. Esta função simples é chamada todos os dias pelo site (veja vercel.json)
--  e evita que o banco pause. Ela só devolve a data e hora atual: não lê nem
--  mostra nenhum dado da ONG.
--
--  QUANDO RODAR: uma vez.
--  COMO: Supabase → SQL Editor → New query → cole TUDO → Run.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.manter_ativo()
RETURNS TIMESTAMPTZ
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$ SELECT now(); $$;

REVOKE ALL ON FUNCTION public.manter_ativo() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.manter_ativo() TO anon, authenticated;
