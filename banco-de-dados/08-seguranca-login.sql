-- ============================================================================
-- SIGOA — Sistema Integrado de Gestão para ONGs de Animais
-- © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados.
-- Uso permitido somente conforme o arquivo LICENSE do projeto.
-- ============================================================================
--  ARQUIVO 8 DE 8 — SEGURANÇA: SÓ QUEM FEZ LOGIN ENTRA  (SEMPRE O ÚLTIMO)
--
--  O QUE FAZ: tranca o banco. Visitantes sem login não conseguem ver nem
--  alterar nada; só usuários logados acessam os dados da ONG.
--
--  QUANDO RODAR: por último, depois de testar que o login funciona e que você
--  criou o seu usuário em Authentication → Users.
--  IMPORTANTE: rode este arquivo DE NOVO sempre que rodar qualquer outro arquivo
--  que crie tabelas novas (ele aplica a trava em todas as tabelas).
--
--  COMO: Supabase → SQL Editor → New query → cole TUDO → Run.
--  Pode rodar quantas vezes quiser: apaga as regras antigas e recria.
-- ============================================================================

-- 1) Liga a proteção em todas as tabelas e troca as regras abertas
--    ("para qualquer visitante") por regras "só para usuários logados".
DO $$
DECLARE t record; p record;
BEGIN
  -- (perfis e convites ficam de fora: têm regras próprias, no arquivo 06)
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename NOT IN ('perfis', 'convites') LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t.tablename);
    FOR p IN SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = t.tablename LOOP
      EXECUTE format('DROP POLICY %I ON %I', p.policyname, t.tablename);
    END LOOP;
    EXECUTE format('CREATE POLICY "somente logados" ON %I FOR ALL TO authenticated USING (true) WITH CHECK (true)', t.tablename);
  END LOOP;
END $$;

-- 2) As visões passam a respeitar as regras de quem consulta
ALTER VIEW IF EXISTS vw_pessoas_com_cargos       SET (security_invoker = true);
ALTER VIEW IF EXISTS vw_condicoes_atuais_animais SET (security_invoker = true);
ALTER VIEW IF EXISTS vw_situacao_atual_animais   SET (security_invoker = true);

-- 3) Visitantes (anon) perdem qualquer acesso; usuários logados mantêm o necessário
REVOKE ALL ON ALL TABLES    IN SCHEMA public FROM anon;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon;
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated;

-- 4) Tabelas de usuários (se existirem): só LEITURA para logados; convites fechados
DO $$
BEGIN
  IF to_regclass('public.perfis') IS NOT NULL THEN
    REVOKE ALL ON public.perfis FROM anon, authenticated;
    GRANT SELECT ON public.perfis TO authenticated;
  END IF;
  IF to_regclass('public.convites') IS NOT NULL THEN
    REVOKE ALL ON public.convites FROM anon, authenticated;
  END IF;
END $$;

-- Para conferir (deve listar só "somente logados" em cada tabela):
--   SELECT tablename, policyname, roles FROM pg_policies WHERE schemaname = 'public' ORDER BY 1;
