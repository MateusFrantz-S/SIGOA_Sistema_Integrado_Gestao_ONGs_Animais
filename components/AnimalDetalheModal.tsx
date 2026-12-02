// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Janela com o cadastro completo de um animal (dados, doenças/deficiências e
// histórico médico). Busca tudo pelo id, então pode ser aberta de QUALQUER
// tela: Painel, Cadastro, Controle clínico e Adoções.
'use client'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { createClient } from '@/utils/supabase/client'
import EditarAnimalButton from './EditarAnimalButton'
import { GaleriaFotos } from './FotosAnimal'
import { tiposRegistro, RegistroMedico } from './HistoricoMedico'
import type { StatusOpcao, Tipo } from './NovoAnimalForm'
import VinculoAdocaoModal, { VinculoInfo } from './VinculoAdocaoModal'
import { ETAPA_STATUS } from '@/utils/animais'
import { useIconeAnimal } from '@/utils/emojis'

const br = (iso?: string | null) => (iso ? new Date(iso + 'T00:00:00').toLocaleDateString('pt-BR') : '—')

export default function AnimalDetalheModal({ animalId, aoFechar }: { animalId: string; aoFechar: () => void }) {
  const supabase = createClient()
  const [a, setA] = useState<any>(null)
  const [historico, setHistorico] = useState<RegistroMedico[]>([])
  const [tipos, setTipos] = useState<Tipo[]>([])
  const [statusOpcoes, setStatusOpcoes] = useState<StatusOpcao[]>([])
  const [erro, setErro] = useState<string | null>(null)
  const [etapa, setEtapa] = useState<string | null>(null)
  const [adotante, setAdotante] = useState<string | null>(null)
  const [vinculo, setVinculo] = useState<VinculoInfo | null>(null)
  const [editandoVinculo, setEditandoVinculo] = useState(false)
  const [recarga, setRecarga] = useState(0)
  const { icone } = useIconeAnimal()

  useEffect(() => {
    let ativo = true
    ;(async () => {
      const { data, error } = await supabase
        .from('animais')
        .select('*, animal_condicoes(id, tipo_condicao_id, status_id, observacoes, tipos_condicao(nome), opcoes_status_condicao(nome))')
        .eq('id', animalId).single()
      if (!ativo) return
      if (error || !data) { setErro(error?.message ?? 'Animal não encontrado.'); return }
      setA(data)
      const { data: ad } = await supabase.from('adocoes').select('id, etapa, pessoa_id, data_adocao').eq('animal_id', animalId).order('criado_em', { ascending: false }).limit(1).maybeSingle()
      if (!ativo) return
      setEtapa((ad as any)?.etapa ?? null)
      setAdotante(null); setVinculo(null)
      if ((ad as any)?.pessoa_id) {
        const { data: pes } = await supabase.from('pessoas').select('nome').eq('id', (ad as any).pessoa_id).maybeSingle()
        const nome = (pes as any)?.nome
        if (ativo && nome) {
          setVinculo({ adocaoId: (ad as any).id, animalId, animalNome: (data as any)?.nome ?? '', pessoaId: (ad as any).pessoa_id, pessoaNome: nome, etapa: (ad as any).etapa, dataAdocao: (ad as any).data_adocao })
          if ((ad as any).etapa === 'adotado') setAdotante(`Adotado por: ${nome}`)
          else if ((ad as any).etapa === 'em_processo_adocao') setAdotante(`Em processo de adoção com: ${nome}`)
        }
      }
      const [h, t, s] = await Promise.all([
        supabase.from('historico_medico').select('id, data_registro, tipo, descricao, veterinario').eq('animal_id', animalId).order('data_registro', { ascending: false }),
        supabase.from('tipos_condicao').select('id, nome, categoria, especie_restricao, usa_status').order('nome'),
        supabase.from('opcoes_status_condicao').select('id, nome').order('ordem_exibicao'),
      ])
      if (!ativo) return
      setHistorico((h.data ?? []) as RegistroMedico[])
      setTipos((t.data ?? []) as Tipo[])
      setStatusOpcoes((s.data ?? []) as StatusOpcao[])
    })()
    return () => { ativo = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animalId, recarga])

  return createPortal(
    <div className="modal-fundo aberto" onClick={(e) => { if (e.target === e.currentTarget) aoFechar() }}>
      <div className="modal largo">
        <div className="modal-header">
          <h2>{a ? `${icone(a.especie, a.raca)} ${a.nome}` : 'Cadastro do animal'}{etapa && ETAPA_STATUS[etapa] && <span className={`badge ${ETAPA_STATUS[etapa].cor}`} style={{ marginLeft: 10, verticalAlign: 'middle' }}>{ETAPA_STATUS[etapa].texto}</span>}</h2>
          <button className="modal-fechar" onClick={aoFechar}>✕</button>
        </div>

        {adotante && (
          <div className="info-adotante" style={{ marginBottom: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
            <span>🏠 {adotante}</span>
            {vinculo && <button type="button" className="btn ghost small" onClick={() => setEditandoVinculo(true)}>✏️ Editar / remover vínculo</button>}
          </div>
        )}
        {editandoVinculo && vinculo && (
          <VinculoAdocaoModal vinculo={vinculo} aoFechar={() => setEditandoVinculo(false)} aoConcluir={() => setRecarga((r) => r + 1)} />
        )}

        {!a && !erro && <p>Carregando...</p>}
        {erro && <p className="erro-form">{erro}</p>}

        {a && (
          <>
            <div className="detalhe-grid">
              <div><span>Espécie</span>{a.especie}</div>
              <div><span>Raça</span>{a.raca || '—'}</div>
              <div><span>Cor</span>{a.cor || '—'}</div>
              <div><span>Sexo</span>{a.sexo === 'Macho' ? '♂ Macho' : a.sexo === 'Fêmea' ? '♀ Fêmea' : '—'}</div>
              <div><span>Nascimento (estimado)</span>{br(a.data_nascimento_estimada)}</div>
              <div><span>Data do resgate</span>{br(a.data_resgate)}</div>
              <div><span>Local do resgate</span>{a.local_resgate || '—'}</div>
              <div><span>Castração</span>
                {a.castrado ? `Castrado${a.data_castracao_realizada ? ' em ' + br(a.data_castracao_realizada) : ''}` : `Não castrado — prevista para ${br(a.data_castracao_prevista)}`}
              </div>
            </div>
            {a.descricao && <p style={{ margin: '4px 0 16px' }}>{a.descricao}</p>}

            <div className="section-title" style={{ marginTop: 8 }}>Doenças / deficiências</div>
            {a.animal_condicoes?.length ? (
              <div className="badge-row" style={{ marginTop: 0, marginBottom: 16 }}>
                {a.animal_condicoes.map((c: any) => (
                  <span key={c.id} className="badge red">
                    {c.tipos_condicao?.nome}{c.opcoes_status_condicao ? `: ${c.opcoes_status_condicao.nome}` : ''}{c.observacoes ? ` — ${c.observacoes}` : ''}
                  </span>
                ))}
              </div>
            ) : <p style={{ marginBottom: 16 }}>Nenhuma registrada.</p>}

            <div className="section-title">Fotos</div>
            <GaleriaFotos animalId={a.id} />

            <div className="section-title">Histórico médico</div>
            {historico.length === 0 && <p style={{ marginBottom: 16 }}>Nenhum registro médico.</p>}
            {historico.map((h) => (
              <div className="historico-linha" key={h.id}>
                <div>
                  <span className="badge purple" style={{ marginRight: 8 }}>{tiposRegistro[h.tipo] ?? h.tipo}</span>
                  <strong>{br(h.data_registro)}</strong>
                  {h.veterinario && <span style={{ color: 'var(--text-muted)' }}> · {h.veterinario}</span>}
                </div>
                <div style={{ marginTop: 6, color: 'var(--text-muted)', whiteSpace: 'pre-wrap' }}>{h.descricao}</div>
              </div>
            ))}

            <div style={{ marginTop: 18 }}>
              <EditarAnimalButton
                animal={{
                  id: a.id, nome: a.nome, especie: a.especie, raca: a.raca, cor: a.cor, sexo: a.sexo,
                  data_nascimento_estimada: a.data_nascimento_estimada, data_resgate: a.data_resgate,
                  local_resgate: a.local_resgate, descricao: a.descricao, castrado: a.castrado,
                  data_castracao_prevista: a.data_castracao_prevista, data_castracao_realizada: a.data_castracao_realizada,
                }}
                condicoes={(a.animal_condicoes ?? []).map((c: any) => ({
                  key: c.id, id: c.id, tipo_condicao_id: c.tipo_condicao_id, status_id: c.status_id ?? '', observacoes: c.observacoes ?? '',
                }))}
                tipos={tipos} statusOpcoes={statusOpcoes} historico={historico} adotante={adotante ?? undefined}
                aoSalvar={aoFechar}
              />
            </div>
          </>
        )}
      </div>
    </div>,
    document.body
  )
}
