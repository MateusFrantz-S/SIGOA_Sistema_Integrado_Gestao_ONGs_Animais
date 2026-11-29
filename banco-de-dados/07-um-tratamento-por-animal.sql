-- ============================================================================
-- SIGOA — Sistema Integrado de Gestão para ONGs de Animais
-- © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados.
-- Uso permitido somente conforme o arquivo LICENSE do projeto.
-- ============================================================================
--  ARQUIVO 7 DE 8 — UM TRATAMENTO ATIVO POR ANIMAL  (RECOMENDADO, MAS OPCIONAL)
--
--  O QUE FAZ: impede, direto no banco, que o mesmo animal tenha dois cartões de
--  tratamento em andamento ao mesmo tempo. (A tela já avisa, isto é uma
--  segunda proteção.)
--
--  QUANDO RODAR: uma vez, depois do arquivo 01.
--
--  PASSO 1 — veja se já existe animal repetido. Rode SÓ esta consulta:
--      SELECT animal_id, count(*) FROM tratamentos
--      WHERE etapa <> 'concluido' GROUP BY animal_id HAVING count(*) > 1;
--    • Não apareceu nenhuma linha? Vá para o PASSO 2.
--    • Apareceu linha? No Controle clínico, mova os cartões repetidos para
--      "Concluído" e só então faça o PASSO 2.
--
--  PASSO 2 — rode o comando abaixo (cole TUDO → Run).
-- ============================================================================

CREATE UNIQUE INDEX IF NOT EXISTS idx_um_tratamento_ativo_por_animal
    ON tratamentos (animal_id) WHERE etapa <> 'concluido';
