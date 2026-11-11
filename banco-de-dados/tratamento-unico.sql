-- ============================================================================
-- SIGOA — (RECOMENDADO) Um animal só pode ter UM tratamento em andamento
-- O site já impede o duplicado na tela; este índice garante também no banco.
-- Rode no SQL Editor do Supabase.
--
-- PASSO 1: confira se já existe animal repetido. Rode só esta consulta:
--   SELECT animal_id, count(*) FROM tratamentos
--   WHERE etapa <> 'concluido' GROUP BY animal_id HAVING count(*) > 1;
-- Se ela retornar linhas, no Controle clínico mova os cartões repetidos para
-- "Concluído" e só então faça o PASSO 2.
--
-- PASSO 2: crie o índice.
-- ============================================================================
CREATE UNIQUE INDEX IF NOT EXISTS idx_um_tratamento_ativo_por_animal
  ON tratamentos (animal_id) WHERE etapa <> 'concluido';
