// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
import { createClient } from '@/utils/supabase/server'
import PessoasLista from '@/components/PessoasLista'

export default async function PessoasPage() {
  const supabase = await createClient()
  const { data: cargos } = await supabase.from('cargos').select('*').order('nome')
  const { data: pessoas } = await supabase.from('vw_pessoas_com_cargos').select('*').order('nome')

  // Animais ligados a cada pessoa (consultas simples, sem relacionamentos aninhados)
  const { data: adocoes } = await supabase
    .from('adocoes').select('id, animal_id, pessoa_id, etapa, data_adocao').not('pessoa_id', 'is', null)
  const { data: animais } = await supabase.from('animais').select('id, nome, especie')
  const animalPorId = new Map<string, any>(((animais ?? []) as any[]).map((a): [string, any] => [a.id, a]))

  const animaisPorPessoa: Record<string, { nome: string; especie: string; etapa: string; animalId: string; adocaoId: string; dataAdocao: string | null }[]> = {}
  for (const ad of (adocoes ?? []) as any[]) {
    const a = animalPorId.get(ad.animal_id)
    if (!a) continue
    ;(animaisPorPessoa[ad.pessoa_id] ??= []).push({ nome: a.nome, especie: a.especie, etapa: ad.etapa, animalId: a.id, adocaoId: ad.id, dataAdocao: ad.data_adocao ?? null })
  }

  return <PessoasLista pessoas={(pessoas ?? []) as any[]} cargos={(cargos ?? []) as any[]} animaisPorPessoa={animaisPorPessoa} />
}
