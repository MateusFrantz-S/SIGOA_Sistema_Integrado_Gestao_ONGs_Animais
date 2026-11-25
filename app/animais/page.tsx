// Local no projeto: app/animais/page.tsx (SUBSTITUA o arquivo existente)
import { createClient } from '@/utils/supabase/server'
import AnimaisLista from '@/components/AnimaisLista'
import { buscarCapas } from '@/utils/capas'

export default async function AnimaisPage() {
  const supabase = await createClient()
  const { data: animais } = await supabase
    .from('animais')
    .select('*, animal_condicoes(id, tipo_condicao_id, status_id, observacoes, tipos_condicao(nome), opcoes_status_condicao(nome))')
    .order('criado_em', { ascending: false })
  const { data: tipos } = await supabase.from('tipos_condicao').select('id, nome, categoria, especie_restricao, usa_status').order('nome')
  const { data: statusOpcoes } = await supabase.from('opcoes_status_condicao').select('id, nome').order('ordem_exibicao')

  // Histórico médico (consulta separada: se a tabela ainda não existe, a tela continua funcionando)
  const { data: historicoTodos } = await supabase
    .from('historico_medico').select('id, animal_id, data_registro, tipo, descricao, veterinario')
    .order('data_registro', { ascending: false })
  const historicoPorAnimal: Record<string, any[]> = {}
  for (const h of (historicoTodos ?? []) as any[]) (historicoPorAnimal[h.animal_id] ||= []).push(h)

  // Status de cada animal (etapa no quadro de Adoções) e foto de capa
  const { data: adocoes } = await supabase.from('adocoes').select('animal_id, etapa')
  const etapaPorAnimal: Record<string, string> = {}
  for (const ad of (adocoes ?? []) as any[]) etapaPorAnimal[ad.animal_id] = ad.etapa
  const capaPorAnimal = await buscarCapas(supabase)

  return (
    <AnimaisLista
      animais={(animais ?? []) as any[]} historicoPorAnimal={historicoPorAnimal}
      tipos={tipos ?? []} statusOpcoes={statusOpcoes ?? []}
      etapaPorAnimal={etapaPorAnimal} capaPorAnimal={capaPorAnimal}
    />
  )
}
