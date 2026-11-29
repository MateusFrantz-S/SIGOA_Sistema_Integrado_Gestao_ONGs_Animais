// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Kanban arrastável: ao soltar um cartão em outra coluna, atualiza
// tratamentos.etapa no Supabase na hora (sem precisar salvar depois).
'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { useKanbanDrag, acabouDeArrastar } from './useKanbanDrag'
import AnimalDetalheModal from './AnimalDetalheModal'
import ModalVincularPessoa from './ModalVincularPessoa'
import { sincronizarAdocaoComClinico } from '@/utils/sincronizarAdocao'
import AvatarAnimal from './AvatarAnimal'
import FiltrosAnimalBar from './FiltrosAnimalBar'
import { FILTROS_VAZIOS, FiltrosAnimal, passaFiltro, especieCor } from '@/utils/animais'

type Tratamento = {
  id: string
  etapa: string
  animais: { id: string; nome: string; especie: string; raca: string | null; cor?: string | null; descricao: string | null; castrado: boolean; data_nascimento_estimada: string | null; data_castracao_prevista: string | null; animal_condicoes?: any[] } | null
}
type AdocaoInfo = { id: string; etapa: string; pessoaNome: string | null }
type Pessoa = { id: string; nome: string; cargos: string }

const colunas = [
  { chave: 'triagem', titulo: 'Triagem' },
  { chave: 'em_tratamento', titulo: 'Em tratamento' },
  { chave: 'recuperacao', titulo: 'Recuperação' },
  { chave: 'concluido', titulo: 'Concluído' },
]

export default function KanbanClinico({ tratamentos: tratamentosProp, adocaoPorAnimal, pessoasAdotantes, capaPorAnimal = {} }: { tratamentos: Tratamento[]; adocaoPorAnimal: Record<string, AdocaoInfo>; pessoasAdotantes: Pessoa[]; capaPorAnimal?: Record<string, string> }) {
  const router = useRouter()
  const supabase = createClient()

  const [tratamentos, setTratamentos] = useState<Tratamento[]>(tratamentosProp)
  useEffect(() => { setTratamentos(tratamentosProp) }, [tratamentosProp])
  const [erro, setErro] = useState<string | null>(null)
  const [filtros, setFiltros] = useState<FiltrosAnimal>(FILTROS_VAZIOS)
  const [detalheId, setDetalheId] = useState<string | null>(null)
  const [vinculando, setVinculando] = useState<Tratamento | null>(null)

  async function moverPara(tratamentoId: string, novaEtapa: string) {
    if (!tratamentoId) return
    const atual = tratamentos.find((t) => t.id === tratamentoId)
    if (!atual || atual.etapa === novaEtapa) return
    // não deixa o mesmo animal ficar duas vezes ativo no quadro
    if (atual.etapa === 'concluido' && novaEtapa !== 'concluido') {
      const idAnimal = atual.animais?.id
      const { data: outro } = await supabase.from('tratamentos').select('id').eq('animal_id', idAnimal ?? '').neq('etapa', 'concluido').neq('id', tratamentoId).limit(1)
      if (outro && outro.length > 0) { setErro('Este animal já tem outro tratamento em andamento. Conclua-o antes de reabrir este.'); return }
    }
    const anterior = tratamentos
    // move o cartão na tela na hora (otimista); desfaz se o banco recusar
    setTratamentos((lista) => lista.map((t) => (t.id === tratamentoId ? { ...t, etapa: novaEtapa } : t)))
    const { data, error } = await supabase.from('tratamentos').update({ etapa: novaEtapa, data_termino_real: novaEtapa === 'concluido' ? new Date().toISOString().slice(0, 10) : null }).eq('id', tratamentoId).select('id')
    if (error || !data || data.length === 0) {
      setTratamentos(anterior)
      setErro(error ? `Erro do banco: ${error.message}` : 'O banco não gravou a mudança (falta permissão de UPDATE em tratamentos).')
      return
    }
    // reflete a mudança no kanban de Adoções
    const animalId = tratamentos.find((t) => t.id === tratamentoId)?.animais?.id
    const erroSync = animalId ? await sincronizarAdocaoComClinico(supabase, animalId) : null
    setErro(erroSync ? `Tratamento atualizado, mas não foi possível atualizar Adoções: ${erroSync}` : null)
    router.refresh()
  }

  const iniciarArraste = useKanbanDrag(moverPara)

  return (
    <>
    {erro && <p className="erro-form" style={{ marginBottom: 12 }}>{erro}</p>}
    <FiltrosAnimalBar animais={tratamentos.map((t) => t.animais).filter(Boolean)} filtros={filtros} aoMudar={setFiltros} />
    <div className="kanban">
      {colunas.map((col) => {
        const lista = tratamentos.filter((t) => t.etapa === col.chave && t.animais && passaFiltro(t.animais, filtros))
        return (
          <div
            className="kanban-col"
            data-col={col.chave}
            key={col.chave}
          >
            <div className="kanban-col-header">
              <h3>{col.titulo}</h3>
              <span className="count-pill">{lista.length}</span>
            </div>
            {lista.map((t) => {
              const a = t.animais
              if (!a) return null
              return (
                <div
                  className="animal-card kanban-card"
                  key={t.id}
                  onPointerDown={(e) => iniciarArraste(e, t.id)}
                  onClick={(e) => { if (acabouDeArrastar() || !e.currentTarget.contains(e.target as Node) || (e.target as HTMLElement).closest('button,select')) return; setDetalheId(a.id) }}
                >
                  <div className="top-row">
                    <span className="drag-handle" title="Arraste para mover">⠿</span>
                    <AvatarAnimal especie={a.especie} raca={a.raca} foto={capaPorAnimal[a.id]} />
                    <span className={`badge ${especieCor[a.especie] || 'purple'}`}>{a.especie}</span>
                  </div>
                  <h3>{a.nome}</h3>
                  <p className="desc">{a.descricao?.slice(0, 60)}</p>
                  <select className="mover-select" value={t.etapa} onChange={(e) => moverPara(t.id, e.target.value)} aria-label="Mover para">
                    {colunas.map((c) => <option key={c.chave} value={c.chave}>{c.titulo}</option>)}
                  </select>
                  {adocaoPorAnimal[a.id]?.pessoaNome && (
                    <div className="badge-row"><span className="badge cyan">Adotante: {adocaoPorAnimal[a.id].pessoaNome}</span></div>
                  )}
                  {adocaoPorAnimal[a.id] && (
                    <button type="button" className="link-pessoa-btn" onClick={() => setVinculando(t)}>
                      {adocaoPorAnimal[a.id].pessoaNome ? 'Trocar adotante' : '+ Vincular adotante'}
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        )
      })}
    </div>
    {detalheId && <AnimalDetalheModal animalId={detalheId} aoFechar={() => setDetalheId(null)} />}
    {vinculando?.animais && adocaoPorAnimal[vinculando.animais.id] && (
      <ModalVincularPessoa
        animal={vinculando.animais}
        adocaoId={adocaoPorAnimal[vinculando.animais.id].id}
        etapaAtual={vinculando.etapa !== 'concluido' ? 'em_tratamento_clinico' : adocaoPorAnimal[vinculando.animais.id].etapa}
        pessoasAdotantes={pessoasAdotantes}
        aoFechar={() => setVinculando(null)}
      />
    )}
    </>
  )
}
