// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Histórico médico do animal: lista de registros (data, tipo, descrição,
// veterinário). Com "animalId" (edição) cada registro é salvo/apagado no
// banco na hora; sem "animalId" (cadastro novo) fica como rascunho e é
// gravado pelo formulário depois que o animal for salvo.
'use client'
import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { hojeISO, minimoISO, validarData } from '@/utils/datas'

export type RegistroMedico = {
  id: string; data_registro: string; tipo: string; descricao: string; veterinario: string | null
}
export const tiposRegistro: Record<string, string> = {
  consulta: 'Consulta', vacina: 'Vacina', vermifugo: 'Vermífugo', cirurgia: 'Cirurgia',
  exame: 'Exame', medicamento: 'Medicamento', outro: 'Outro',
}
const hoje = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const br = (iso: string) => new Date(iso + 'T00:00:00').toLocaleDateString('pt-BR')

export default function HistoricoMedico({
  animalId, itensIniciais = [], aoMudarRascunho,
}: { animalId?: string; itensIniciais?: RegistroMedico[]; aoMudarRascunho?: (itens: RegistroMedico[]) => void }) {
  const supabase = createClient()
  const [itens, setItens] = useState<RegistroMedico[]>(itensIniciais)
  const [data, setData] = useState(hoje())
  const [tipo, setTipo] = useState('consulta')
  const [descricao, setDescricao] = useState('')
  const [vet, setVet] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  function atualizar(novos: RegistroMedico[]) {
    setItens(novos)
    if (!animalId) aoMudarRascunho?.(novos)
  }

  async function adicionar() {
    if (!descricao.trim()) { setErro('Descreva o registro.'); return }
    const erroData = validarData('Data do registro', data)
    if (erroData) { setErro(erroData); return }
    setErro(null)
    const base = { data_registro: data, tipo, descricao: descricao.trim(), veterinario: vet.trim() || null }
    if (animalId) {
      setSalvando(true)
      const { data: novo, error } = await supabase.from('historico_medico').insert({ animal_id: animalId, ...base }).select().single()
      setSalvando(false)
      if (error || !novo) {
        setErro(error?.message.includes('historico_medico')
          ? 'A tabela historico_medico ainda não existe no banco — rode o SQL do histórico médico no Supabase.'
          : error?.message ?? 'Erro ao salvar o registro.')
        return
      }
      atualizar([novo as RegistroMedico, ...itens])
    } else {
      atualizar([{ id: crypto.randomUUID(), ...base }, ...itens])
    }
    setDescricao(''); setVet('')
  }

  async function remover(id: string) {
    if (animalId) {
      const { error } = await supabase.from('historico_medico').delete().eq('id', id)
      if (error) { setErro(error.message); return }
    }
    atualizar(itens.filter((i) => i.id !== id))
  }

  const ordenados = [...itens].sort((a, b) => b.data_registro.localeCompare(a.data_registro))

  return (
    <div>
      {ordenados.length === 0 && <span className="dica-campo">Nenhum registro médico.</span>}
      {ordenados.map((i) => (
        <div className="condicao-item" key={i.id} style={{ alignItems: 'flex-start' }}>
          <div style={{ flex: '1 1 100%', fontSize: 13 }}>
            <span className="badge purple" style={{ marginRight: 8 }}>{tiposRegistro[i.tipo] ?? i.tipo}</span>
            <strong>{br(i.data_registro)}</strong>
            {i.veterinario && <span style={{ color: 'var(--text-muted)' }}> · {i.veterinario}</span>}
            <button type="button" className="modal-fechar" style={{ float: 'right' }} onClick={() => remover(i.id)} title="Remover">✕</button>
            <div style={{ marginTop: 6, color: 'var(--text-muted)', whiteSpace: 'pre-wrap' }}>{i.descricao}</div>
          </div>
        </div>
      ))}

      <div className="condicao-item" style={{ marginTop: 10 }} onKeyDown={(e) => { if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') { e.preventDefault(); adicionar() } }}>
        <input type="date" min={minimoISO()} max={hojeISO()} value={data} onChange={(e) => setData(e.target.value)} style={{ flex: '0 1 150px' }} />
        <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
          {Object.entries(tiposRegistro).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
        </select>
        <input placeholder="Veterinário / clínica (opcional)" value={vet} onChange={(e) => setVet(e.target.value)} />
        <input placeholder="Descrição (ex: Vacina V4, 1ª dose)" value={descricao} onChange={(e) => setDescricao(e.target.value)} style={{ flex: '1 1 100%' }} />
        <button type="button" className="btn small" onClick={adicionar} disabled={salvando}>{salvando ? 'Salvando...' : '+ Adicionar registro'}</button>
      </div>
      {erro && <p className="erro-form">{erro}</p>}
    </div>
  )
}
