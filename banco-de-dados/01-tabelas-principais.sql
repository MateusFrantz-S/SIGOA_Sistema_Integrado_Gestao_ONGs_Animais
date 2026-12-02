-- ============================================================================
-- SIGOA — Sistema Integrado de Gestão para ONGs de Animais
-- © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados.
-- Uso permitido somente conforme o arquivo LICENSE do projeto.
-- ============================================================================
--  ARQUIVO 1 DE 8 — TABELAS PRINCIPAIS
--
--  O QUE FAZ: cria as "gavetas" onde o sistema guarda tudo: pessoas e cargos,
--  animais, doenças/deficiências, controle clínico, adoções e histórico médico.
--
--  QUANDO RODAR: uma vez, logo depois de criar o projeto no Supabase.
--  COMO: Supabase → SQL Editor → New query → cole TUDO → clique em Run.
--  RESULTADO ESPERADO: a mensagem "Success. No rows returned".
--  Se rodar de novo por engano, não tem problema: nada é apagado nem duplicado.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";


-- ---------------------------------------------------------------------------
-- 1) PESSOAS E CARGOS
--    Uma única lista de pessoas. O "cargo" (Adotante, Fornecedor, Voluntário...)
--    é um rótulo; a mesma pessoa pode ter vários cargos ao mesmo tempo.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS cargos (
    id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome      TEXT NOT NULL UNIQUE,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS pessoas (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome           TEXT NOT NULL,
    telefone       TEXT,
    email          TEXT,
    endereco       TEXT,
    criado_em      TIMESTAMPTZ NOT NULL DEFAULT now(),
    atualizado_em  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_pessoas_nome ON pessoas (nome);

CREATE TABLE IF NOT EXISTS pessoa_cargos (
    pessoa_id UUID NOT NULL REFERENCES pessoas(id) ON DELETE CASCADE,
    cargo_id  UUID NOT NULL REFERENCES cargos(id)  ON DELETE CASCADE,
    PRIMARY KEY (pessoa_id, cargo_id)
);

-- Cargos que já vêm prontos (você pode criar outros pelo sistema)
INSERT INTO cargos (nome) VALUES ('Adotante'), ('Fornecedor') ON CONFLICT (nome) DO NOTHING;


-- ---------------------------------------------------------------------------
-- 2) ANIMAIS
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS animais (
    id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome                      TEXT NOT NULL,
    foto_url                  TEXT,
    especie                   TEXT NOT NULL,
    raca                      TEXT,
    cor                       TEXT,
    sexo                      TEXT CHECK (sexo IN ('Macho', 'Fêmea')),
    data_nascimento_estimada  DATE,
    data_resgate              DATE NOT NULL,
    local_resgate             TEXT,
    foto_local_resgate        TEXT,
    pessoa_indicacao          TEXT,
    descricao                 TEXT,
    caracteristicas           TEXT,
    castrado                  BOOLEAN NOT NULL DEFAULT false,
    data_castracao_prevista   DATE,
    data_castracao_realizada  DATE,
    criado_em                 TIMESTAMPTZ NOT NULL DEFAULT now(),
    atualizado_em             TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_animais_nome     ON animais (nome);
CREATE INDEX IF NOT EXISTS idx_animais_especie  ON animais (especie);
CREATE INDEX IF NOT EXISTS idx_animais_castrado ON animais (castrado);

-- Sexo do animal (Macho ou Fêmea). Para bancos que já existiam antes desta coluna:
ALTER TABLE animais ADD COLUMN IF NOT EXISTS sexo TEXT;
ALTER TABLE animais DROP CONSTRAINT IF EXISTS animais_sexo_check;
ALTER TABLE animais ADD CONSTRAINT animais_sexo_check CHECK (sexo IN ('Macho', 'Fêmea'));


-- ---------------------------------------------------------------------------
-- 3) DOENÇAS E DEFICIÊNCIAS
--    "tipos_condicao" é a lista de doenças/deficiências/lesões que existem
--    (você cria novas pelo sistema). "animal_condicoes" liga cada uma ao animal.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tipos_condicao (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome              TEXT NOT NULL UNIQUE,
    categoria         TEXT NOT NULL CHECK (categoria IN ('doenca', 'lesao', 'deficiencia')),
    especie_restricao TEXT,                          -- ex.: "Gato" (vazio = vale para qualquer espécie)
    usa_status        BOOLEAN NOT NULL DEFAULT true, -- se acompanha um resultado de teste
    criado_em         TIMESTAMPTZ NOT NULL DEFAULT now()
);
INSERT INTO tipos_condicao (nome, categoria, especie_restricao, usa_status) VALUES
    ('FIV',  'doenca', 'Gato', true),
    ('FeLV', 'doenca', 'Gato', true)
ON CONFLICT (nome) DO NOTHING;

CREATE TABLE IF NOT EXISTS opcoes_status_condicao (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome            TEXT NOT NULL UNIQUE,
    ordem_exibicao  INTEGER NOT NULL DEFAULT 0,
    criado_em       TIMESTAMPTZ NOT NULL DEFAULT now()
);
INSERT INTO opcoes_status_condicao (nome, ordem_exibicao) VALUES
    ('Não testado', 1), ('Negativo', 2), ('Positivo', 3), ('Inconclusivo', 4)
ON CONFLICT (nome) DO NOTHING;

CREATE TABLE IF NOT EXISTS animal_condicoes (
    id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    animal_id              UUID NOT NULL REFERENCES animais(id) ON DELETE CASCADE,
    tipo_condicao_id       UUID NOT NULL REFERENCES tipos_condicao(id) ON DELETE RESTRICT,
    status_id              UUID REFERENCES opcoes_status_condicao(id) ON DELETE SET NULL,
    local_lesao            TEXT,
    data_registro          DATE NOT NULL DEFAULT CURRENT_DATE,
    data_reteste_sugerida  DATE,
    observacoes            TEXT,
    criado_em              TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_animal_condicoes_animal ON animal_condicoes (animal_id);
CREATE INDEX IF NOT EXISTS idx_animal_condicoes_tipo   ON animal_condicoes (tipo_condicao_id);

-- Regra de proteção: uma doença exclusiva de uma espécie (ex.: FIV só em gatos)
-- não pode ser registrada em animal de outra espécie.
CREATE OR REPLACE FUNCTION validar_condicao_por_especie()
RETURNS TRIGGER AS $$
DECLARE
    v_especie_animal TEXT;
    v_restricao TEXT;
BEGIN
    SELECT especie_restricao INTO v_restricao FROM tipos_condicao WHERE id = NEW.tipo_condicao_id;
    IF v_restricao IS NOT NULL THEN
        SELECT LOWER(especie) INTO v_especie_animal FROM animais WHERE id = NEW.animal_id;
        IF v_especie_animal <> LOWER(v_restricao) THEN
            RAISE EXCEPTION 'Este tipo de condição é restrito à espécie % (animal é %).', v_restricao, v_especie_animal;
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_validar_condicao_especie ON animal_condicoes;
CREATE TRIGGER trg_validar_condicao_especie
    BEFORE INSERT OR UPDATE ON animal_condicoes
    FOR EACH ROW EXECUTE FUNCTION validar_condicao_por_especie();

-- Visão pronta: o registro mais recente de cada doença em cada animal.
CREATE OR REPLACE VIEW vw_condicoes_atuais_animais AS
SELECT DISTINCT ON (ac.animal_id, ac.tipo_condicao_id)
    ac.animal_id,
    ac.tipo_condicao_id,
    tc.nome AS tipo_nome,
    tc.categoria,
    ac.status_id,
    os.nome AS status_nome,
    ac.data_registro
FROM animal_condicoes ac
JOIN tipos_condicao tc ON tc.id = ac.tipo_condicao_id
LEFT JOIN opcoes_status_condicao os ON os.id = ac.status_id
ORDER BY ac.animal_id, ac.tipo_condicao_id, ac.data_registro DESC, ac.criado_em DESC;

CREATE TABLE IF NOT EXISTS vacinas_vermifugos (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    animal_id               UUID NOT NULL REFERENCES animais(id) ON DELETE CASCADE,
    tipo                    TEXT NOT NULL CHECK (tipo IN ('vacina', 'vermifugo', 'antipulga')),
    nome_produto            TEXT NOT NULL,
    data_aplicacao          DATE NOT NULL,
    data_proxima_aplicacao  DATE
);
CREATE INDEX IF NOT EXISTS idx_vacinas_animal ON vacinas_vermifugos (animal_id);


-- ---------------------------------------------------------------------------
-- 4) CONTROLE CLÍNICO (quadro de tratamento)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tratamentos (
    id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    animal_id              UUID NOT NULL REFERENCES animais(id) ON DELETE CASCADE,
    tipo_tratamento        TEXT NOT NULL,
    etapa                  TEXT NOT NULL DEFAULT 'triagem'
                           CHECK (etapa IN ('triagem', 'em_tratamento', 'recuperacao', 'concluido')),
    data_inicio            DATE NOT NULL DEFAULT CURRENT_DATE,
    data_prevista_termino  DATE,
    data_termino_real      DATE,
    observacoes            TEXT,
    criado_em              TIMESTAMPTZ NOT NULL DEFAULT now(),
    atualizado_em          TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_tratamentos_animal ON tratamentos (animal_id);
CREATE INDEX IF NOT EXISTS idx_tratamentos_etapa  ON tratamentos (etapa);

CREATE TABLE IF NOT EXISTS visitas_veterinarias (
    id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tratamento_id             UUID NOT NULL REFERENCES tratamentos(id) ON DELETE CASCADE,
    data_visita               DATE NOT NULL DEFAULT CURRENT_DATE,
    tosa                      BOOLEAN NOT NULL DEFAULT false,
    banho                     BOOLEAN NOT NULL DEFAULT false,
    procedimentos_realizados  TEXT,
    clinica_ou_veterinario    TEXT,
    custo                     NUMERIC(10,2),
    criado_em                 TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_visitas_tratamento ON visitas_veterinarias (tratamento_id);

-- Histórico médico do animal (consultas, vacinas, exames...)
CREATE TABLE IF NOT EXISTS historico_medico (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    animal_id      UUID NOT NULL REFERENCES animais(id) ON DELETE CASCADE,
    data_registro  DATE NOT NULL DEFAULT CURRENT_DATE,
    tipo           TEXT NOT NULL DEFAULT 'consulta'
                   CHECK (tipo IN ('consulta','vacina','vermifugo','cirurgia','exame','medicamento','outro')),
    descricao      TEXT NOT NULL,
    veterinario    TEXT,
    criado_em      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_historico_medico_animal ON historico_medico (animal_id, data_registro DESC);


-- ---------------------------------------------------------------------------
-- 5) ADOÇÕES (quadro de adoção) e LEMBRETES DE CASTRAÇÃO
--    O vínculo "qual pessoa adotou qual animal" fica na tabela "adocoes".
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS adocoes (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    animal_id             UUID NOT NULL REFERENCES animais(id) ON DELETE CASCADE,
    pessoa_id             UUID REFERENCES pessoas(id) ON DELETE SET NULL,
    etapa                 TEXT NOT NULL DEFAULT 'aguardando_adocao'
                          CHECK (etapa IN ('aguardando_adocao', 'em_tratamento_clinico',
                                            'em_processo_adocao', 'adotado')),
    data_inicio_processo  DATE NOT NULL DEFAULT CURRENT_DATE,
    data_adocao           DATE,
    criado_em             TIMESTAMPTZ NOT NULL DEFAULT now(),
    atualizado_em         TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_adocoes_animal ON adocoes (animal_id);
CREATE INDEX IF NOT EXISTS idx_adocoes_pessoa ON adocoes (pessoa_id);
CREATE INDEX IF NOT EXISTS idx_adocoes_etapa  ON adocoes (etapa);
-- No máximo um processo de adoção "em andamento" por animal
CREATE UNIQUE INDEX IF NOT EXISTS idx_adocoes_ativa_unica ON adocoes (animal_id) WHERE etapa <> 'adotado';

CREATE TABLE IF NOT EXISTS lembretes_castracao (
    id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    animal_id                 UUID NOT NULL REFERENCES animais(id) ON DELETE CASCADE,
    pessoa_id                 UUID NOT NULL REFERENCES pessoas(id) ON DELETE CASCADE,
    data_prevista_castracao   DATE NOT NULL,
    data_notificacao          DATE NOT NULL,
    status                    TEXT NOT NULL DEFAULT 'pendente'
                              CHECK (status IN ('pendente', 'notificado', 'confirmado', 'realizado')),
    confirmado_pelo_adotante  BOOLEAN NOT NULL DEFAULT false,
    criado_em                 TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_lembretes_animal ON lembretes_castracao (animal_id);
CREATE INDEX IF NOT EXISTS idx_lembretes_status ON lembretes_castracao (status);


-- ---------------------------------------------------------------------------
-- 6) AUTOMAÇÕES
-- ---------------------------------------------------------------------------
-- Atualiza sozinho a coluna "atualizado_em" quando um registro é alterado
CREATE OR REPLACE FUNCTION atualizar_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.atualizado_em = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_animais_timestamp     ON animais;
DROP TRIGGER IF EXISTS trg_tratamentos_timestamp ON tratamentos;
DROP TRIGGER IF EXISTS trg_adocoes_timestamp     ON adocoes;
DROP TRIGGER IF EXISTS trg_pessoas_timestamp     ON pessoas;
CREATE TRIGGER trg_animais_timestamp     BEFORE UPDATE ON animais     FOR EACH ROW EXECUTE FUNCTION atualizar_timestamp();
CREATE TRIGGER trg_tratamentos_timestamp BEFORE UPDATE ON tratamentos FOR EACH ROW EXECUTE FUNCTION atualizar_timestamp();
CREATE TRIGGER trg_adocoes_timestamp     BEFORE UPDATE ON adocoes     FOR EACH ROW EXECUTE FUNCTION atualizar_timestamp();
CREATE TRIGGER trg_pessoas_timestamp     BEFORE UPDATE ON pessoas     FOR EACH ROW EXECUTE FUNCTION atualizar_timestamp();

-- Todo animal cadastrado ganha sozinho um cartão no quadro de Adoções
CREATE OR REPLACE FUNCTION criar_adocao_inicial()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO adocoes (animal_id, etapa) VALUES (NEW.id, 'aguardando_adocao');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_criar_adocao_inicial ON animais;
CREATE TRIGGER trg_criar_adocao_inicial AFTER INSERT ON animais
    FOR EACH ROW EXECUTE FUNCTION criar_adocao_inicial();


-- ---------------------------------------------------------------------------
-- 7) VISÕES PRONTAS (facilitam as telas do sistema)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE VIEW vw_situacao_atual_animais AS
SELECT
    a.id AS animal_id,
    a.nome,
    COALESCE(ad.etapa, 'aguardando_adocao') AS situacao_atual
FROM animais a
LEFT JOIN LATERAL (
    SELECT etapa FROM adocoes
    WHERE adocoes.animal_id = a.id
    ORDER BY criado_em DESC
    LIMIT 1
) ad ON true;

-- Pessoas com os cargos juntos numa linha só (ex.: "Adotante, Fornecedor")
CREATE OR REPLACE VIEW vw_pessoas_com_cargos AS
SELECT
    p.id,
    p.nome,
    p.telefone,
    p.email,
    p.endereco,
    COALESCE(STRING_AGG(c.nome, ', ' ORDER BY c.nome), '') AS cargos
FROM pessoas p
LEFT JOIN pessoa_cargos pc ON pc.pessoa_id = p.id
LEFT JOIN cargos c ON c.id = pc.cargo_id
GROUP BY p.id, p.nome, p.telefone, p.email, p.endereco;
