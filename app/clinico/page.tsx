// Local no projeto: app/clinico/page.tsx (SUBSTITUA o arquivo existente)
import { createClient } from '@/utils/supabase/server'
import KanbanClinico from '@/components/KanbanClinico'
import IniciarTratamentoForm from '@/components/IniciarTratamentoForm'

export default async function ClinicoPage() {
  const supabase = await createClient()

  const { data: tratamentos } = await supabase
    .from('tratamentos')
    .select('id, etapa, animais(id, nome, especie, raca, descricao, castrado, data_nascimento_estimada, data_castracao_prevista)')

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

  return (
    <>
      <div className="page-header">
        <h1>Controle clínico</h1>
        <p>Arraste os cartões conforme o tratamento avança</p>
      </div>

      <IniciarTratamentoForm animaisSemTratamento={animaisSemTratamento} />

      <KanbanClinico tratamentos={(tratamentos ?? []) as any} adocaoPorAnimal={adocaoPorAnimal} pessoasAdotantes={pessoasAdotantes} />
    </>
  )
}
