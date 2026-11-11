-- ============================================================================
-- SIGOA — Função "manter ativo"
-- O plano grátis do Supabase pausa o projeto após 7 dias sem uso. O site chama
-- esta função todos os dias (veja vercel.json) para o banco nunca ficar parado.
-- A função só devolve a data/hora atual: não lê nem expõe nenhum dado.
-- Rode UMA vez no Supabase: SQL Editor > New query > cole tudo > Run.
-- ============================================================================
CREATE OR REPLACE FUNCTION public.manter_ativo()
RETURNS TIMESTAMPTZ
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$ SELECT now(); $$;

REVOKE ALL ON FUNCTION public.manter_ativo() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.manter_ativo() TO anon, authenticated;
