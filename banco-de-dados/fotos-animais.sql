-- ============================================================================
-- SIGOA — Fotos dos animais (hospedadas no imgbb.com)
-- Rode UMA vez no Supabase: SQL Editor > New query > cole tudo > Run.
-- O arquivo da foto fica no imgbb; aqui guardamos só o ENDEREÇO (link) dela.
-- ============================================================================

CREATE TABLE IF NOT EXISTS animal_fotos (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  animal_id      UUID NOT NULL REFERENCES animais(id) ON DELETE CASCADE,
  url            TEXT NOT NULL,          -- endereço da foto no imgbb (tamanho completo)
  url_miniatura  TEXT,                   -- endereço da miniatura (carrega mais rápido)
  delete_url     TEXT,                   -- link do imgbb para apagar a foto de lá, se quiser
  nome_arquivo   TEXT,                   -- nome original do arquivo
  criado_em      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_animal_fotos_animal ON animal_fotos (animal_id, criado_em);

ALTER TABLE animal_fotos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "fotos_autenticados" ON animal_fotos;
CREATE POLICY "fotos_autenticados" ON animal_fotos
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
GRANT SELECT, INSERT, UPDATE, DELETE ON animal_fotos TO authenticated;

-- (OPCIONAL) Se você chegou a rodar o antigo "midia-animais.sql" (fotos e vídeos
-- no Supabase Storage), pode apagar a tabela antiga com a linha abaixo:
-- DROP TABLE IF EXISTS animal_midias;
