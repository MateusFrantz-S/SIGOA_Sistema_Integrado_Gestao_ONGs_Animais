// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// "Abre" um tratamento para um animal que ainda não tem nenhum em
// andamento — é o que faz o animal aparecer no kanban clínico.
'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { sincronizarAdocaoComClinico } from '@/utils/sincronizarAdocao'

type Animal = { id: string; nome: string }

export default function IniciarTratamentoForm({ animaisSemTratamento }: { animaisSemTratamento: Animal[] }) {
  const router = useRouter()
  const supabase = createClient()
  const [animalId, setAnimalId] = useState('')
  const [tipo, setTipo] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function salvar(e: React.FormEvent) {
    e.preventDefault()
    if (!animalId || !tipo.trim()) { setErro('Selecione o animal e informe o tipo de tratamento.'); return }
    setSalvando(true); setErro(null)
    // confere no banco (dado mais novo) se o animal já está em tratamento
    const { data: jaTem } = await supabase.from('tratamentos').select('id').eq('animal_id', animalId).neq('etapa', 'concluido').limit(1)
    if (jaTem && jaTem.length > 0) { setSalvando(false); setErro('Este animal já está em tratamento no Controle clínico.'); router.refresh(); return }
    const { error } = await supabase.from('tratamentos').insert({ animal_id: animalId, tipo_tratamento: tipo, etapa: 'triagem' })
    if (error) { setSalvando(false); setErro(error.message); return }
    const erroSync = await sincronizarAdocaoComClinico(supabase, animalId)
    setSalvando(false)
    if (erroSync) setErro(`Tratamento criado, mas não foi possível atualizar Adoções: ${erroSync}`)
    setAnimalId(''); setTipo('')
    router.refresh()
  }

  return (
    <form className="form-card" onSubmit={salvar} style={{ display: 'flex', gap: 10, alignItems: 'flex-end', flexWrap: 'wrap' }}>
      <div className="field" style={{ marginBottom: 0, minWidth: 200 }}>
        <label>Animal</label>
        <select value={animalId} onChange={(e) => setAnimalId(e.target.value)}>
          <option value="">— Selecione —</option>
          {animaisSemTratamento.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
        </select>
      </div>
      <div className="field" style={{ marginBottom: 0, minWidth: 200 }}>
        <label>Tipo de tratamento</label>
        <input value={tipo} onChange={(e) => setTipo(e.target.value)} placeholder="Ex: Cirurgia de castração" />
      </div>
      <button className="btn" type="submit" disabled={salvando}>{salvando ? 'Salvando...' : 'Iniciar tratamento'}</button>
      {erro && <p className="erro-form">{erro}</p>}
    </form>
  )
}
