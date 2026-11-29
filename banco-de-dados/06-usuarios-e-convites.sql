-- ============================================================================
-- SIGOA — Sistema Integrado de Gestão para ONGs de Animais
-- © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados.
-- Uso permitido somente conforme o arquivo LICENSE do projeto.
-- ============================================================================
--  ARQUIVO 6 DE 8 — USUÁRIOS, ADMINISTRADOR E CONVITES
--
--  O QUE FAZ: prepara o controle de quem pode entrar no sistema.
--    • O PRIMEIRO usuário criado vira ADMINISTRADOR automaticamente.
--    • Os demais são "usuário": veem e fazem tudo, menos criar outros usuários.
--    • O administrador pode convidar pessoas por e-mail (link de uso único).
--
--  QUANDO RODAR: uma vez, DEPOIS de criar o primeiro usuário em
--  Authentication → Users (GUIA-NOVA-ONG, Parte 7).
--  COMO: Supabase → SQL Editor → New query → cole TUDO → Run.
--  Pode rodar de novo sem problema.
-- ============================================================================

CREATE TABLE IF NOT EXISTS perfis (
    id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email      TEXT NOT NULL,
    usuario    TEXT NOT NULL,                 -- nome de usuário para o login (sem @)
    nome       TEXT,
    papel      TEXT NOT NULL DEFAULT 'usuario' CHECK (papel IN ('admin', 'usuario')),
    criado_em  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS perfis_usuario_unico ON perfis (lower(usuario));
CREATE UNIQUE INDEX IF NOT EXISTS perfis_email_unico   ON perfis (lower(email));

CREATE TABLE IF NOT EXISTS convites (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email       TEXT NOT NULL,
    token       TEXT NOT NULL UNIQUE,         -- código secreto do link
    criado_por  UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    criado_em   TIMESTAMPTZ NOT NULL DEFAULT now(),
    expira_em   TIMESTAMPTZ NOT NULL DEFAULT now() + INTERVAL '7 days',
    usado_em    TIMESTAMPTZ
);

-- Cria o perfil sozinho sempre que um usuário é criado no login
CREATE OR REPLACE FUNCTION public.criar_perfil_novo_usuario()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE base TEXT; nome_usuario TEXT; papel_novo TEXT;
BEGIN
  base := lower(regexp_replace(
            coalesce(nullif(NEW.raw_user_meta_data->>'usuario', ''), split_part(NEW.email, '@', 1)),
            '[^a-zA-Z0-9._-]', '', 'g'));
  IF base = '' THEN base := 'usuario'; END IF;
  nome_usuario := base;
  IF EXISTS (SELECT 1 FROM perfis WHERE lower(usuario) = nome_usuario) THEN
    nome_usuario := base || substr(md5(random()::text), 1, 4);
  END IF;
  papel_novo := CASE WHEN EXISTS (SELECT 1 FROM perfis) THEN 'usuario' ELSE 'admin' END;
  INSERT INTO perfis (id, email, usuario, nome, papel)
  VALUES (NEW.id, NEW.email, nome_usuario, NEW.raw_user_meta_data->>'nome', papel_novo);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_criar_perfil ON auth.users;
CREATE TRIGGER trg_criar_perfil AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.criar_perfil_novo_usuario();

-- Usuários que já existiam ganham perfil (o mais antigo vira administrador)
INSERT INTO perfis (id, email, usuario, papel)
SELECT t.id, t.email,
       t.base || CASE WHEN t.rn > 1 THEN t.rn::text ELSE '' END,
       CASE WHEN t.ordem = 1 AND NOT EXISTS (SELECT 1 FROM perfis WHERE papel = 'admin') THEN 'admin' ELSE 'usuario' END
FROM (
  SELECT u.id, u.email,
         COALESCE(NULLIF(lower(regexp_replace(split_part(u.email, '@', 1), '[^a-zA-Z0-9._-]', '', 'g')), ''), 'usuario') AS base,
         row_number() OVER (PARTITION BY lower(regexp_replace(split_part(u.email, '@', 1), '[^a-zA-Z0-9._-]', '', 'g')) ORDER BY u.created_at) AS rn,
         row_number() OVER (ORDER BY u.created_at) AS ordem
  FROM auth.users u
  WHERE NOT EXISTS (SELECT 1 FROM perfis p WHERE p.id = u.id)
) t
ON CONFLICT DO NOTHING;

-- Segurança: usuários logados só LEEM os perfis. Quem cria, altera ou apaga
-- usuários é o servidor do site (com a chave secreta), e só para o administrador.
ALTER TABLE perfis ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "perfis_leitura" ON perfis;
CREATE POLICY "perfis_leitura" ON perfis FOR SELECT TO authenticated USING (true);
REVOKE ALL ON perfis FROM anon, authenticated;
GRANT SELECT ON perfis TO authenticated;

-- Convites: ninguém no navegador lê ou altera (o código secreto não pode vazar)
ALTER TABLE convites ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON convites FROM anon, authenticated;

-- Para conferir quem é administrador, rode:
--   SELECT usuario, email, papel FROM perfis ORDER BY criado_em;
