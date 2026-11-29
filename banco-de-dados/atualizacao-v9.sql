-- ============================================================================
-- SIGOA — atualização V9: listas de espécie, raça e cor
-- Rode UMA vez no SQL Editor do Supabase (pode rodar de novo sem problema).
-- Depois, rode de novo o arquivo seguranca-login.sql.
-- ============================================================================

CREATE TABLE IF NOT EXISTS opcoes_animal (
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo      TEXT NOT NULL CHECK (tipo IN ('especie', 'raca', 'cor')),
  nome      TEXT NOT NULL CHECK (length(btrim(nome)) > 0),
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Emoji opcional de cada espécie/raça (aparece no lugar da foto)
ALTER TABLE opcoes_animal ADD COLUMN IF NOT EXISTS emoji TEXT;

-- Não deixa cadastrar duas vezes o mesmo item (sem diferenciar maiúsculas/minúsculas)
CREATE UNIQUE INDEX IF NOT EXISTS idx_opcoes_animal_unica ON opcoes_animal (tipo, lower(btrim(nome)));

ALTER TABLE opcoes_animal ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS opcoes_autenticados ON opcoes_animal;
CREATE POLICY opcoes_autenticados ON opcoes_animal
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
GRANT SELECT, INSERT, UPDATE, DELETE ON opcoes_animal TO authenticated;

-- Espécies iniciais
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
