-- ============================================================================
-- INSTALAR O BANCO DO SIGOA (use em um projeto Supabase NOVO e vazio)
-- Como usar: Supabase → SQL Editor → New query → cole TUDO → Run.
-- Depois rode também o arquivo  seguranca-login.sql  (fecha o banco para
-- visitantes). Tutorial completo: utils/supabase/config.ts
-- ============================================================================

/* ============================================================================
   SISTEMA DE GESTÃO PARA ONG DE RESGATE DE ANIMAIS
   Arquivo: schema.sql
   Banco:   PostgreSQL (compatível com Supabase, Neon, Railway, etc.)
   Versão:  2 — pessoas unificadas (adotante/fornecedor viram "cargos" de uma
             mesma pessoa), doenças e deficiências generalizadas em catálogo
             (substitui a tabela exclusiva de FIV/FeLV), e o campo de estoque
             de produtos foi removido por enquanto.

   Organização deste arquivo, em 7 blocos:
     1. PESSOAS E CARGOS      (adotante, fornecedor... sem duplicar cadastro)
     2. PRODUTOS E FORNECEDORES
     3. ANIMAIS (cadastro principal)
     4. DOENÇAS E DEFICIÊNCIAS (catálogo genérico, com status por condição)
     5. CONTROLE CLÍNICO (kanban de tratamento)
     6. ADOÇÃO (kanban de adoção) e LEMBRETES DE CASTRAÇÃO
     7. USUÁRIOS DO SISTEMA
   ============================================================================ */

CREATE EXTENSION IF NOT EXISTS "pgcrypto";


/* ============================================================================
   BLOCO 1 — PESSOAS E CARGOS
   ============================================================================

   Antes, "adotante" e "fornecedor" eram duas tabelas separadas. O problema:
   se uma mesma pessoa fosse as duas coisas (por exemplo, alguém que doa
   ração E também adotou um gato), ela precisaria de dois cadastros
   diferentes, sem nenhuma ligação entre eles.

   Agora existe UMA tabela de pessoas, e o "papel" que cada pessoa exerce
   (adotante, fornecedor, e outros que a ONG queira criar no futuro, como
   "voluntário") fica em uma tabela de cargos à parte, ligada por uma
   tabela de ligação (N para N) — assim uma pessoa pode ter vários cargos
   ao mesmo tempo, e cadastrar um cargo novo não exige mexer em código.
   ============================================================================ */

-- Catálogo de cargos (papéis que uma pessoa pode ter na ONG). Começa com
-- "Adotante" e "Fornecedor", mas você pode adicionar outros pela tela
-- (ex: "Voluntário", "Veterinário parceiro") sem precisar de migração.
CREATE TABLE cargos (
    id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome      TEXT NOT NULL UNIQUE,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Cadastro único de pessoas. Repare que NÃO existe nenhuma referência a
-- animal aqui — o cadastro da pessoa é totalmente independente de ela
-- estar (ou não) adotando algo. O vínculo com o animal só é criado depois,
-- lá na tabela "adocoes" (bloco 6), quando o processo realmente começa.
CREATE TABLE pessoas (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome           TEXT NOT NULL,
    telefone       TEXT,
    email          TEXT,
    endereco       TEXT,
    criado_em      TIMESTAMPTZ NOT NULL DEFAULT now(),
    atualizado_em  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_pessoas_nome ON pessoas (nome);

-- Ligação N-para-N entre pessoas e cargos: uma pessoa pode ter vários
-- cargos (ex: Adotante + Fornecedor ao mesmo tempo), e um cargo pode ser
-- usado por várias pessoas.
CREATE TABLE pessoa_cargos (
    pessoa_id UUID NOT NULL REFERENCES pessoas(id) ON DELETE CASCADE,
    cargo_id  UUID NOT NULL REFERENCES cargos(id) ON DELETE CASCADE,
    PRIMARY KEY (pessoa_id, cargo_id)
);


/* ============================================================================
   BLOCO 2 — PRODUTOS E FORNECEDORES
   ============================================================================ */

CREATE TABLE categorias_produtos (
    id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome      TEXT NOT NULL UNIQUE,
    criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Catálogo de produtos. O campo de quantidade em estoque foi removido por
-- enquanto (a pedido) — se no futuro a ONG quiser controlar estoque de
-- verdade, basta adicionar de volta uma coluna "quantidade_estoque" aqui
-- (ou, melhor ainda, uma tabela própria de "movimentacoes_estoque" com
-- entradas e saídas, que dá um histórico mais confiável que um número solto).
CREATE TABLE produtos (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    categoria_id  UUID REFERENCES categorias_produtos(id) ON DELETE SET NULL,
    nome          TEXT NOT NULL,
    descricao     TEXT,
    foto_url      TEXT,
    cor           TEXT,
    tamanho       TEXT,
    criado_em     TIMESTAMPTZ NOT NULL DEFAULT now(),
    atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Estende um produto (1 para 1) só com os campos extras de medicamento.
CREATE TABLE medicamentos (
    produto_id        UUID PRIMARY KEY REFERENCES produtos(id) ON DELETE CASCADE,
    doenca_tratamento TEXT,
    observacoes       TEXT
);

-- Quais produtos cada FORNECEDOR (uma pessoa com o cargo "Fornecedor")
-- costuma fornecer, e a que preço. Repare que "pessoa_id" aponta para a
-- tabela única de pessoas, não para uma tabela "fornecedores" separada.
CREATE TABLE fornecedor_produtos (
    pessoa_id      UUID NOT NULL REFERENCES pessoas(id) ON DELETE CASCADE,
    produto_id     UUID NOT NULL REFERENCES produtos(id) ON DELETE CASCADE,
    preco_unitario NUMERIC(10,2),
    PRIMARY KEY (pessoa_id, produto_id)
);

-- Histórico de compras feitas a um fornecedor.
CREATE TABLE compras_fornecedor (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pessoa_id   UUID NOT NULL REFERENCES pessoas(id) ON DELETE RESTRICT,
    produto_id  UUID NOT NULL REFERENCES produtos(id) ON DELETE RESTRICT,
    quantidade  INTEGER NOT NULL CHECK (quantidade > 0),
    valor_total NUMERIC(10,2) NOT NULL,
    data_compra DATE NOT NULL DEFAULT CURRENT_DATE
);


/* ============================================================================
   BLOCO 3 — ANIMAIS (cadastro principal)
   ============================================================================ */

CREATE TABLE animais (
    id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome                      TEXT NOT NULL,
    foto_url                  TEXT,
    especie                   TEXT NOT NULL,
    raca                      TEXT,
    cor                       TEXT,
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
CREATE INDEX idx_animais_nome ON animais (nome);
CREATE INDEX idx_animais_especie ON animais (especie);
CREATE INDEX idx_animais_castrado ON animais (castrado);


/* ============================================================================
   BLOCO 4 — DOENÇAS E DEFICIÊNCIAS (catálogo genérico)
   ============================================================================

   Esta é a principal mudança estrutural pedida: em vez de uma tabela só
   para FIV/FeLV e outra genérica para "doença/lesão", agora existe UM
   catálogo de tipos de condição (que já vem com FIV e FeLV cadastrados,
   mas aceita qualquer doença, lesão ou deficiência que a ONG queira
   adicionar) e UM catálogo de opções de status (não testado, negativo,
   positivo, inconclusivo — também extensível).

   Ao registrar uma condição em um animal, você escolhe o TIPO (ex: "FIV")
   e, se fizer sentido para aquele tipo, o STATUS (ex: "Positivo"). O
   mesmo fluxo vale para qualquer doença cadastrada, não só FIV/FeLV.
   ============================================================================ */

-- Catálogo de tipos de condição — cresce conforme a ONG precisar, sem
-- alterar o banco. "categoria" organiza o tipo (usada nos filtros da
-- tela), e "especie_restricao" permite travar um tipo a uma espécie
-- específica (FIV e FeLV, por exemplo, só valem para gatos); deixe em
-- branco para um tipo que vale para qualquer espécie.
CREATE TABLE tipos_condicao (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome              TEXT NOT NULL UNIQUE,         -- ex: "FIV", "FeLV", "Diabetes", "Cegueira"
    categoria         TEXT NOT NULL CHECK (categoria IN ('doenca', 'lesao', 'deficiencia')),
    especie_restricao TEXT,                         -- ex: "Gato" · NULL = qualquer espécie
    usa_status        BOOLEAN NOT NULL DEFAULT true, -- se esse tipo acompanha um status (teste/resultado)
    criado_em         TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Alguns tipos já vêm cadastrados de exemplo — FIV e FeLV migram para cá
-- em vez de terem uma tabela própria, exatamente como foi pedido.
INSERT INTO tipos_condicao (nome, categoria, especie_restricao, usa_status) VALUES
    ('FIV',  'doenca', 'Gato', true),
    ('FeLV', 'doenca', 'Gato', true);

-- Catálogo de opções de status — também extensível pela tela. Já vem com
-- as quatro opções pedidas, mas nada impede adicionar outras (ex: "Em
-- tratamento", "Curado") conforme a necessidade de cada doença.
CREATE TABLE opcoes_status_condicao (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome             TEXT NOT NULL UNIQUE,
    ordem_exibicao   INTEGER NOT NULL DEFAULT 0,
    criado_em        TIMESTAMPTZ NOT NULL DEFAULT now()
);
INSERT INTO opcoes_status_condicao (nome, ordem_exibicao) VALUES
    ('Não testado',  1),
    ('Negativo',     2),
    ('Positivo',     3),
    ('Inconclusivo', 4);

-- Cada linha é UM registro de UMA condição em UM animal (ex: "Mimi" +
-- "FIV" + "Positivo" + data do teste). Assim como antes, é uma tabela de
-- histórico: se o animal for retestado depois, entra uma linha nova, e o
-- registro anterior não é perdido.
CREATE TABLE animal_condicoes (
    id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    animal_id              UUID NOT NULL REFERENCES animais(id) ON DELETE CASCADE,
    tipo_condicao_id       UUID NOT NULL REFERENCES tipos_condicao(id) ON DELETE RESTRICT,
    status_id              UUID REFERENCES opcoes_status_condicao(id) ON DELETE SET NULL,
    local_lesao            TEXT,   -- só preenchido quando a categoria do tipo é 'lesao'
    data_registro          DATE NOT NULL DEFAULT CURRENT_DATE,
    data_reteste_sugerida  DATE,
    observacoes            TEXT,
    criado_em              TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_animal_condicoes_animal ON animal_condicoes (animal_id);
CREATE INDEX idx_animal_condicoes_tipo ON animal_condicoes (tipo_condicao_id);

-- Trava a "especie_restricao" do tipo de condição: se o tipo é exclusivo
-- de uma espécie (como FIV para gatos), o banco recusa o cadastro para
-- qualquer outra espécie — independentemente de qual tipo seja, não só
-- FIV/FeLV. Isso generaliza a regra que antes só existia para a tabela
-- exclusiva de testes de gato.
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

CREATE TRIGGER trg_validar_condicao_especie
    BEFORE INSERT OR UPDATE ON animal_condicoes
    FOR EACH ROW EXECUTE FUNCTION validar_condicao_por_especie();

-- View: o registro mais recente de cada (animal, tipo de condição). É
-- essa view que a tela deve consultar para mostrar "qual o status atual
-- de FIV desse gato" sem ter que vasculhar todo o histórico manualmente.
CREATE VIEW vw_condicoes_atuais_animais AS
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

-- Vacinas, vermífugos e antipulgas — mantido como tabela própria, já que
-- o fluxo (produto aplicado + datas) é bem diferente do de doenças.
CREATE TABLE vacinas_vermifugos (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    animal_id               UUID NOT NULL REFERENCES animais(id) ON DELETE CASCADE,
    tipo                    TEXT NOT NULL CHECK (tipo IN ('vacina', 'vermifugo', 'antipulga')),
    nome_produto            TEXT NOT NULL,
    data_aplicacao          DATE NOT NULL,
    data_proxima_aplicacao  DATE
);
CREATE INDEX idx_vacinas_animal ON vacinas_vermifugos (animal_id);


/* ============================================================================
   BLOCO 5 — CONTROLE CLÍNICO (o kanban de tratamento)
   ============================================================================ */

CREATE TABLE tratamentos (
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
CREATE INDEX idx_tratamentos_animal ON tratamentos (animal_id);
CREATE INDEX idx_tratamentos_etapa ON tratamentos (etapa);

CREATE TABLE visitas_veterinarias (
    id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tratamento_id            UUID NOT NULL REFERENCES tratamentos(id) ON DELETE CASCADE,
    data_visita              DATE NOT NULL DEFAULT CURRENT_DATE,
    tosa                     BOOLEAN NOT NULL DEFAULT false,
    banho                    BOOLEAN NOT NULL DEFAULT false,
    procedimentos_realizados TEXT,
    clinica_ou_veterinario   TEXT,
    custo                    NUMERIC(10,2),
    criado_em                TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_visitas_tratamento ON visitas_veterinarias (tratamento_id);


/* ============================================================================
   BLOCO 6 — ADOÇÃO (o segundo kanban) e LEMBRETES DE CASTRAÇÃO
   ============================================================================

   Aqui está a outra mudança pedida: o cadastro da pessoa (bloco 1) não
   tem NENHUMA referência a animal. O vínculo entre pessoa e animal só
   nasce aqui, em "adocoes", quando um processo de adoção é de fato
   iniciado — e como é a tabela "adocoes" que tem N linhas por pessoa
   (não o contrário), a MESMA pessoa pode estar ligada a vários animais
   diferentes ao longo do tempo, cada adoção com sua própria linha.
   ============================================================================ */

CREATE TABLE adocoes (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    animal_id             UUID NOT NULL REFERENCES animais(id) ON DELETE CASCADE,
    pessoa_id             UUID REFERENCES pessoas(id) ON DELETE SET NULL,  -- fica vazio até alguém ser vinculado
    etapa                 TEXT NOT NULL DEFAULT 'aguardando_adocao'
                          CHECK (etapa IN ('aguardando_adocao', 'em_tratamento_clinico',
                                            'em_processo_adocao', 'adotado')),
    data_inicio_processo  DATE NOT NULL DEFAULT CURRENT_DATE,
    data_adocao           DATE,
    criado_em             TIMESTAMPTZ NOT NULL DEFAULT now(),
    atualizado_em         TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_adocoes_animal ON adocoes (animal_id);
CREATE INDEX idx_adocoes_pessoa ON adocoes (pessoa_id);
CREATE INDEX idx_adocoes_etapa ON adocoes (etapa);

-- Continua existindo no máximo 1 processo "ativo" por animal por vez.
CREATE UNIQUE INDEX idx_adocoes_ativa_unica ON adocoes (animal_id)
    WHERE etapa <> 'adotado';

CREATE TABLE lembretes_castracao (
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
CREATE INDEX idx_lembretes_animal ON lembretes_castracao (animal_id);
CREATE INDEX idx_lembretes_status ON lembretes_castracao (status);


/* ============================================================================
   BLOCO 7 — USUÁRIOS DO SISTEMA
   ============================================================================ */

CREATE TABLE usuarios_sistema (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome        TEXT NOT NULL,
    email       TEXT NOT NULL UNIQUE,
    senha_hash  TEXT NOT NULL,
    papel       TEXT NOT NULL DEFAULT 'voluntario'
                CHECK (papel IN ('admin', 'veterinario', 'voluntario')),
    criado_em   TIMESTAMPTZ NOT NULL DEFAULT now()
);


/* ============================================================================
   FUNÇÕES AUXILIARES
   ============================================================================ */

CREATE OR REPLACE FUNCTION calcular_idade_animal(p_animal_id UUID)
RETURNS INTEGER AS $$
    SELECT DATE_PART('year', AGE(CURRENT_DATE, data_nascimento_estimada))::INTEGER
    FROM animais WHERE id = p_animal_id;
$$ LANGUAGE sql STABLE;

CREATE OR REPLACE FUNCTION calcular_previsao_castracao(p_animal_id UUID, p_idade_minima_meses INTEGER DEFAULT 6)
RETURNS DATE AS $$
    SELECT (data_nascimento_estimada + (p_idade_minima_meses || ' months')::INTERVAL)::DATE
    FROM animais WHERE id = p_animal_id;
$$ LANGUAGE sql STABLE;

CREATE OR REPLACE FUNCTION atualizar_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.atualizado_em = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_animais_timestamp BEFORE UPDATE ON animais
    FOR EACH ROW EXECUTE FUNCTION atualizar_timestamp();
CREATE TRIGGER trg_tratamentos_timestamp BEFORE UPDATE ON tratamentos
    FOR EACH ROW EXECUTE FUNCTION atualizar_timestamp();
CREATE TRIGGER trg_adocoes_timestamp BEFORE UPDATE ON adocoes
    FOR EACH ROW EXECUTE FUNCTION atualizar_timestamp();
CREATE TRIGGER trg_produtos_timestamp BEFORE UPDATE ON produtos
    FOR EACH ROW EXECUTE FUNCTION atualizar_timestamp();
CREATE TRIGGER trg_pessoas_timestamp BEFORE UPDATE ON pessoas
    FOR EACH ROW EXECUTE FUNCTION atualizar_timestamp();


/* ============================================================================
   VIEW — "situação atual" do animal
   ============================================================================ */

CREATE VIEW vw_situacao_atual_animais AS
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


/* ============================================================================
   VIEW — pessoas com seus cargos agregados em uma lista
   ============================================================================

   Facilita muito a tela de listagem: em vez de fazer um JOIN manual com
   pessoa_cargos toda vez, esta view já devolve "Carla Souza — Adotante,
   Fornecedor" pronto.
   ============================================================================ */

CREATE VIEW vw_pessoas_com_cargos AS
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


-- ============================================================================
-- COMPLEMENTOS usados pelo aplicativo
-- ============================================================================

-- Cargos que a tela de Pessoas usa
INSERT INTO cargos (nome) VALUES ('Adotante'), ('Fornecedor') ON CONFLICT (nome) DO NOTHING;

-- Todo animal cadastrado ganha automaticamente um cartão no kanban de Adoções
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

-- Histórico médico do animal
CREATE TABLE IF NOT EXISTS historico_medico (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  animal_id     UUID NOT NULL REFERENCES animais(id) ON DELETE CASCADE,
  data_registro DATE NOT NULL DEFAULT CURRENT_DATE,
  tipo          TEXT NOT NULL DEFAULT 'consulta'
                CHECK (tipo IN ('consulta','vacina','vermifugo','cirurgia','exame','medicamento','outro')),
  descricao     TEXT NOT NULL,
  veterinario   TEXT,
  criado_em     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_historico_medico_animal ON historico_medico (animal_id, data_registro DESC);
