-- ============================================================================
-- SIGOA — Sistema Integrado de Gestão para ONGs de Animais
-- © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados.
-- Uso permitido somente conforme o arquivo LICENSE do projeto.
-- ============================================================================
--  ARQUIVO 2 DE 8 — FOTOS DOS ANIMAIS
--
--  O QUE FAZ: cria o lugar onde o sistema guarda o ENDEREÇO (link) de cada foto
--  do animal e qual delas é a FOTO DE CAPA (a que aparece no cartão no lugar do
--  emoji). Os arquivos das fotos ficam no site imgbb.com (veja o GUIA-NOVA-ONG).
--
--  QUANDO RODAR: uma vez, depois do arquivo 01.
--  COMO: Supabase → SQL Editor → New query → cole TUDO → Run.
--  Pode rodar de novo sem problema.
-- ============================================================================

CREATE TABLE IF NOT EXISTS animal_fotos (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    animal_id      UUID NOT NULL REFERENCES animais(id) ON DELETE CASCADE,
    url            TEXT NOT NULL,        -- endereço da foto (tamanho completo)
    url_miniatura  TEXT,                 -- endereço da miniatura (carrega mais rápido)
    delete_url     TEXT,                 -- link do imgbb para apagar a foto de lá
    nome_arquivo   TEXT,                 -- nome original do arquivo
    capa           BOOLEAN NOT NULL DEFAULT false,  -- true = foto de capa do animal
    criado_em      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Para quem já tinha a tabela de fotos antes da foto de capa existir
ALTER TABLE animal_fotos ADD COLUMN IF NOT EXISTS capa BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_animal_fotos_animal ON animal_fotos (animal_id, criado_em);
-- Só pode existir UMA foto de capa por animal
CREATE UNIQUE INDEX IF NOT EXISTS idx_animal_fotos_uma_capa ON animal_fotos (animal_id) WHERE capa;

ALTER TABLE animal_fotos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "fotos_autenticados" ON animal_fotos;
CREATE POLICY "fotos_autenticados" ON animal_fotos
    FOR ALL TO authenticated USING (true) WITH CHECK (true);
GRANT SELECT, INSERT, UPDATE, DELETE ON animal_fotos TO authenticated;
