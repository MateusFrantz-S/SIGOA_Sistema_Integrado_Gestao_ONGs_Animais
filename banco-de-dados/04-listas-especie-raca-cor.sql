-- ============================================================================
-- SIGOA — Sistema Integrado de Gestão para ONGs de Animais
-- © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados.
-- Uso permitido somente conforme o arquivo LICENSE do projeto.
-- ============================================================================
--  ARQUIVO 4 DE 8 — LISTAS DE ESPÉCIE, RAÇA E COR (e emojis)
--
--  O QUE FAZ: cria as listas usadas no cadastro do animal. Quando você digita
--  uma espécie, raça ou cor, o sistema sugere os itens já cadastrados e permite
--  cadastrar um novo. Cada espécie ou raça pode ter um emoji, que aparece no
--  lugar da foto quando o animal não tem foto.
--
--  QUANDO RODAR: uma vez, depois do arquivo 03.
--  COMO: Supabase → SQL Editor → New query → cole TUDO → Run.
--  Pode rodar de novo sem problema. Aproveita o que já está nos seus animais.
-- ============================================================================

CREATE TABLE IF NOT EXISTS opcoes_animal (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tipo       TEXT NOT NULL CHECK (tipo IN ('especie', 'raca', 'cor')),
    nome       TEXT NOT NULL CHECK (length(btrim(nome)) > 0),
    emoji      TEXT,                              -- emoji opcional (espécie ou raça)
    criado_em  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Para quem já tinha a tabela antes dos emojis existirem
ALTER TABLE opcoes_animal ADD COLUMN IF NOT EXISTS emoji TEXT;

-- Não permite o mesmo item duas vezes (ignora maiúsculas e minúsculas)
CREATE UNIQUE INDEX IF NOT EXISTS idx_opcoes_animal_unica ON opcoes_animal (tipo, lower(btrim(nome)));

ALTER TABLE opcoes_animal ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "opcoes_autenticados" ON opcoes_animal;
CREATE POLICY "opcoes_autenticados" ON opcoes_animal
    FOR ALL TO authenticated USING (true) WITH CHECK (true);
GRANT SELECT, INSERT, UPDATE, DELETE ON opcoes_animal TO authenticated;

-- Espécies que já vêm prontas
INSERT INTO opcoes_animal (tipo, nome) VALUES ('especie', 'Gato'), ('especie', 'Cachorro')
ON CONFLICT DO NOTHING;

-- Aproveita o que já está cadastrado nos animais
INSERT INTO opcoes_animal (tipo, nome)
SELECT DISTINCT 'especie', btrim(especie) FROM animais WHERE especie IS NOT NULL AND btrim(especie) <> ''
ON CONFLICT DO NOTHING;
INSERT INTO opcoes_animal (tipo, nome)
SELECT DISTINCT 'raca', btrim(raca) FROM animais WHERE raca IS NOT NULL AND btrim(raca) <> ''
ON CONFLICT DO NOTHING;
INSERT INTO opcoes_animal (tipo, nome)
SELECT DISTINCT 'cor', btrim(cor) FROM animais WHERE cor IS NOT NULL AND btrim(cor) <> ''
ON CONFLICT DO NOTHING;
