// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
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

  // Status de cada animal (etapa no quadro de Adoções), adotante e foto de capa
  const { data: adocoes } = await supabase
    .from('adocoes').select('animal_id, pessoa_id, etapa, criado_em').order('criado_em', { ascending: true })
  const { data: pessoas } = await supabase.from('pessoas').select('id, nome')
  const nomePessoa = new Map<string, string>(((pessoas ?? []) as any[]).map((p): [string, string] => [p.id, p.nome]))
  const etapaPorAnimal: Record<string, string> = {}
  const adotantePorAnimal: Record<string, string> = {}
  for (const ad of (adocoes ?? []) as any[]) {   // do mais antigo ao mais novo: o último vale
    etapaPorAnimal[ad.animal_id] = ad.etapa
    delete adotantePorAnimal[ad.animal_id]
    const nome = ad.pessoa_id ? nomePessoa.get(ad.pessoa_id) : null
    if (nome && ad.etapa === 'adotado') adotantePorAnimal[ad.animal_id] = `Adotado por: ${nome}`
    else if (nome && ad.etapa === 'em_processo_adocao') adotantePorAnimal[ad.animal_id] = `Em processo de adoção com: ${nome}`
  }
  const capaPorAnimal = await buscarCapas(supabase)

  return (
    <AnimaisLista
      animais={(animais ?? []) as any[]} historicoPorAnimal={historicoPorAnimal}
      tipos={tipos ?? []} statusOpcoes={statusOpcoes ?? []}
      etapaPorAnimal={etapaPorAnimal} adotantePorAnimal={adotantePorAnimal} capaPorAnimal={capaPorAnimal}
    />
  )
}
