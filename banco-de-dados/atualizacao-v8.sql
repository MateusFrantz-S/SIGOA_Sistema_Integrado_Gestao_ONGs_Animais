-- ============================================================================
-- SIGOA — Atualização v8 (foto de capa + avisos de castração por e-mail)
-- Rode UMA vez no Supabase: SQL Editor > New query > cole tudo > Run.
-- Pode rodar de novo sem problema. Pré-requisito: fotos-animais.sql já rodado.
-- Depois de rodar, rode também o seguranca-login.sql de novo.
-- ============================================================================

-- 1) Foto de capa: qual foto aparece no lugar do emoji do animal.
ALTER TABLE animal_fotos ADD COLUMN IF NOT EXISTS capa BOOLEAN NOT NULL DEFAULT false;
-- só uma capa por animal
CREATE UNIQUE INDEX IF NOT EXISTS idx_animal_fotos_uma_capa ON animal_fotos (animal_id) WHERE capa;

-- 2) Registro dos avisos de castração enviados (evita e-mail repetido).
--    tipo: 'adocao' (ao adotar), 'duas_semanas' (14 dias antes), 'no_dia' (no dia previsto)
CREATE TABLE IF NOT EXISTS castracao_avisos (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  animal_id       UUID NOT NULL REFERENCES animais(id) ON DELETE CASCADE,
  tipo            TEXT NOT NULL CHECK (tipo IN ('adocao', 'duas_semanas', 'no_dia')),
  data_prevista   DATE NOT NULL,
  enviado_em      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (animal_id, tipo, data_prevista)
);

ALTER TABLE castracao_avisos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "avisos_autenticados" ON castracao_avisos;
CREATE POLICY "avisos_autenticados" ON castracao_avisos
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
GRANT SELECT, INSERT, UPDATE, DELETE ON castracao_avisos TO authenticated;
