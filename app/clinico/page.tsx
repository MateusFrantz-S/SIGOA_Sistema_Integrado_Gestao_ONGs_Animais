// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
import { createClient } from '@/utils/supabase/server'
import KanbanClinico from '@/components/KanbanClinico'
import IniciarTratamentoForm from '@/components/IniciarTratamentoForm'
import { buscarCapas } from '@/utils/capas'

export default async function ClinicoPage() {
  const supabase = await createClient()

  const { data: tratamentosBrutos } = await supabase
    .from('tratamentos')
    .select('id, etapa, atualizado_em, animais(id, nome, especie, raca, cor, sexo, descricao, castrado, data_nascimento_estimada, data_castracao_prevista, animal_condicoes(tipos_condicao(nome)))')

  // Regras do quadro:
  // 1) um animal só aparece UMA vez (se houver mais de um cartão, vale o ativo mais recente);
  // 2) cartões em "Concluído" somem 24 horas depois de concluídos.
  const UM_DIA = 24 * 60 * 60 * 1000
  const agora = Date.now()
  const ordenados = [...(tratamentosBrutos ?? [])].sort((a: any, b: any) => +new Date(b.atualizado_em) - +new Date(a.atualizado_em))
  const vistos = new Set<string>()
  const tratamentos: any[] = []
  const ativos = ordenados.filter((t: any) => t.etapa !== 'concluido')
  const concluidos = ordenados.filter((t: any) => t.etapa === 'concluido' && agora - +new Date(t.atualizado_em) < UM_DIA)
  for (const t of [...ativos, ...concluidos]) {
    const id = (t.animais as any)?.id
    if (!id || vistos.has(id)) continue
    vistos.add(id)
    tratamentos.push(t)
  }

  const { data: animais } = await supabase.from('animais').select('id, nome')
  const idsComTratamentoAtivo = new Set(
    (tratamentos ?? [])
      .filter((t) => t.etapa !== 'concluido')
      .map((t) => (t.animais as any)?.id)
  )
  const animaisSemTratamento = (animais ?? []).filter((a) => !idsComTratamentoAtivo.has(a.id))

  // Adoção (cartão do kanban de Adoções) de cada animal em tratamento,
  // para permitir vincular um adotante direto desta tela
  const idsAnimais = (tratamentos ?? []).map((t) => (t.animais as any)?.id).filter(Boolean)
  const { data: adocoes } = idsAnimais.length
    ? await supabase.from('adocoes').select('id, animal_id, etapa, pessoa_id, pessoas(nome)').in('animal_id', idsAnimais).neq('etapa', 'adotado')
    : { data: [] as any[] }
  const adocaoPorAnimal: Record<string, { id: string; etapa: string; pessoaNome: string | null }> = {}
  for (const ad of (adocoes ?? []) as any[]) {
    adocaoPorAnimal[ad.animal_id] = { id: ad.id, etapa: ad.etapa, pessoaNome: ad.pessoas?.nome ?? null }
  }

  const { data: pessoasTodas } = await supabase.from('vw_pessoas_com_cargos').select('*').order('nome')
  const pessoasAdotantes = (pessoasTodas ?? []).filter((p: any) => (p.cargos as string)?.includes('Adotante'))

  const capaPorAnimal = await buscarCapas(supabase)

  return (
    <>
      <div className="page-header">
        <h1>Controle clínico</h1>
        <p>Arraste os cartões conforme o tratamento avança</p>
      </div>

      <IniciarTratamentoForm animaisSemTratamento={animaisSemTratamento} />

      <KanbanClinico tratamentos={(tratamentos ?? []) as any} adocaoPorAnimal={adocaoPorAnimal} pessoasAdotantes={pessoasAdotantes} capaPorAnimal={capaPorAnimal} />
    </>
  )
}
