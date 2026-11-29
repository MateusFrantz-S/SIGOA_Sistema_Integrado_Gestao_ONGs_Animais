-- ============================================================================
-- SIGOA — Sistema Integrado de Gestão para ONGs de Animais
-- © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados.
-- Uso permitido somente conforme o arquivo LICENSE do projeto.
-- ============================================================================
--  ARQUIVO 3 DE 8 — AVISOS DE CASTRAÇÃO POR E-MAIL
--
--  O QUE FAZ: cria o registro dos e-mails de castração já enviados, para o
--  sistema nunca mandar o mesmo aviso duas vezes. São 3 avisos por animal:
--    • "adocao"       → assim que o animal é adotado
--    • "duas_semanas" → 14 dias antes da data da castração
--    • "no_dia"       → no dia da castração
--  (o envio em si é configurado no GUIA-EMAIL-CASTRACAO.md)
--
--  QUANDO RODAR: uma vez, depois do arquivo 02.
--  COMO: Supabase → SQL Editor → New query → cole TUDO → Run.
--  Pode rodar de novo sem problema.
-- ============================================================================

CREATE TABLE IF NOT EXISTS castracao_avisos (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    animal_id      UUID NOT NULL REFERENCES animais(id) ON DELETE CASCADE,
    tipo           TEXT NOT NULL CHECK (tipo IN ('adocao', 'duas_semanas', 'no_dia')),
    data_prevista  DATE NOT NULL,
    enviado_em     TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (animal_id, tipo, data_prevista)
);

ALTER TABLE castracao_avisos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "avisos_autenticados" ON castracao_avisos;
CREATE POLICY "avisos_autenticados" ON castracao_avisos
    FOR ALL TO authenticated USING (true) WITH CHECK (true);
GRANT SELECT, INSERT, UPDATE, DELETE ON castracao_avisos TO authenticated;
