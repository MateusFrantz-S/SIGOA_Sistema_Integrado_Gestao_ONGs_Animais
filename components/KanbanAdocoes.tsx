// Local no projeto: components/KanbanAdocoes.tsx (SUBSTITUA o arquivo existente)
'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { useKanbanDrag, acabouDeArrastar } from './useKanbanDrag'
import AnimalDetalheModal from './AnimalDetalheModal'
import ModalVincularPessoa from './ModalVincularPessoa'

type Adocao = {
  id: string
  etapa: string
  pessoa_id: string | null
  animais: { id: string; nome: string; especie: string; raca: string | null; descricao: string | null; castrado: boolean; data_nascimento_estimada: string | null; data_castracao_prevista: string | null } | null
  pessoas: { id: string; nome: string } | null
}
type Pessoa = { id: string; nome: string; cargos: string }

const colunas = [
  { chave: 'aguardando_adocao', titulo: 'Aguardando adoção' },
  { chave: 'em_tratamento_clinico', titulo: 'Em tratamento clínico' },
  { chave: 'em_processo_adocao', titulo: 'Em processo de adoção' },
  { chave: 'adotado', titulo: 'Adotado' },
]
const especieIcone: Record<string, string> = { Gato: '🐱', Cachorro: '🐶' }
const especieCor: Record<string, string> = { Gato: 'pink', Cachorro: 'cyan' }

export default function KanbanAdocoes({ adocoes: adocoesProp, pessoasAdotantes }: { adocoes: Adocao[]; pessoasAdotantes: Pessoa[] }) {
  const router = useRouter()
  const supabase = createClient()
  const [detalheId, setDetalheId] = useState<string | null>(null)
  const [modalAberto, setModalAberto] = useState<Adocao | null>(null)

  const [adocoes, setAdocoes] = useState<Adocao[]>(adocoesProp)
  useEffect(() => { setAdocoes(adocoesProp) }, [adocoesProp])
  const [erro, setErro] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)

  async function moverPara(adocaoId: string, novaEtapa: string) {
    if (!adocaoId) return
    const anterior = adocoes
    setAdocoes((lista) => lista.map((x) => (x.id === adocaoId ? { ...x, etapa: novaEtapa } : x)))
    const hoje = new Date(); const hojeISO = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`
    // grava a data da adoção ao mover para "Adotado" (usada no Painel) e limpa se voltar atrás
    const { data, error } = await supabase.from('adocoes').update({ etapa: novaEtapa, data_adocao: novaEtapa === 'adotado' ? hojeISO : null }).eq('id', adocaoId).select('id')
    if (error || !data || data.length === 0) {
      setAdocoes(anterior)
      setErro(error ? `Erro do banco: ${error.message}` : 'O banco não gravou a mudança (falta permissão de UPDATE em adocoes).')
      return
    }
    setErro(null)
    // Animal adotado e ainda não castrado: avisa adotante e gestão por e-mail (com lembrete de calendário).
    const ad = anterior.find((x) => x.id === adocaoId)
    if (novaEtapa === 'adotado' && ad?.animais && !ad.animais.castrado) {
      try {
        const r = await fetch('/api/lembrete-castracao', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ animalId: ad.animais.id }) })
        const j = await r.json().catch(() => ({}))
        setAviso(j.enviado ? `E-mail de lembrete de castração enviado (${j.destinatarios} destinatário(s)).` : j.motivo || j.erro || null)
      } catch { setAviso('Não foi possível enviar o e-mail de lembrete. A adoção foi salva.') }
    }
    router.refresh()
  }

  const iniciarArraste = useKanbanDrag(moverPara)

  return (
    <>
      {erro && <p className="erro-form" style={{ marginBottom: 12 }}>{erro}</p>}
      {aviso && <p style={{ marginBottom: 12, color: 'var(--text-muted)', fontSize: 13 }}>✉️ {aviso}</p>}
      <div className="kanban">
        {colunas.map((col) => {
          const lista = adocoes.filter((ad) => ad.etapa === col.chave)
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
              {lista.map((ad) => {
                const a = ad.animais
                if (!a) return null
                return (
                  <div
                    className="animal-card kanban-card"
                    key={ad.id}
                  onPointerDown={(e) => iniciarArraste(e, ad.id)}
                  onClick={(e) => { if (acabouDeArrastar() || !e.currentTarget.contains(e.target as Node) || (e.target as HTMLElement).closest('button,select')) return; setDetalheId(a.id) }}
                  >
                    <div className="top-row">
                    <span className="drag-handle" title="Arraste para mover">⠿</span>
                      <div className="avatar">{especieIcone[a.especie] || '🐾'}</div>
                      <span className={`badge ${especieCor[a.especie] || 'purple'}`}>{a.especie}</span>
                    </div>
                    <h3>{a.nome}</h3>
                    <p className="desc">{a.descricao?.slice(0, 60)}</p>
                    {ad.pessoas && (
                      <div className="badge-row"><span className="badge cyan">{ad.pessoas.nome}</span></div>
                    )}
                    <select className="mover-select" value={ad.etapa} onChange={(e) => moverPara(ad.id, e.target.value)} aria-label="Mover para">
                      {colunas.map((c) => <option key={c.chave} value={c.chave}>{c.titulo}</option>)}
                    </select>
                    <button type="button" className="link-pessoa-btn" onClick={() => setModalAberto(ad)}>
                      {ad.pessoas ? 'Trocar adotante' : '+ Vincular adotante'}
                    </button>
                  </div>
                )
              })}
            </div>
          )
        })}
      </div>

      {detalheId && <AnimalDetalheModal animalId={detalheId} aoFechar={() => setDetalheId(null)} />}

      {modalAberto && modalAberto.animais && (
        <ModalVincularPessoa
          animal={modalAberto.animais}
          adocaoId={modalAberto.id}
          etapaAtual={modalAberto.etapa}
          pessoasAdotantes={pessoasAdotantes}
          aoFechar={() => setModalAberto(null)}
        />
      )}
    </>
  )
}
