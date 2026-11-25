// Local no projeto: app/pessoas/page.tsx (SUBSTITUA o arquivo existente)
import { createClient } from '@/utils/supabase/server'
import PessoasLista from '@/components/PessoasLista'

export default async function PessoasPage() {
  const supabase = await createClient()
  const { data: cargos } = await supabase.from('cargos').select('*').order('nome')
  const { data: pessoas } = await supabase.from('vw_pessoas_com_cargos').select('*').order('nome')

  // Animais ligados a cada pessoa (consultas simples, sem relacionamentos aninhados)
  const { data: adocoes } = await supabase
    .from('adocoes').select('animal_id, pessoa_id, etapa').not('pessoa_id', 'is', null)
  const { data: animais } = await supabase.from('animais').select('id, nome, especie')
  const animalPorId = new Map(((animais ?? []) as any[]).map((a) => [a.id, a]))

  const animaisPorPessoa: Record<string, { nome: string; especie: string; etapa: string }[]> = {}
  for (const ad of (adocoes ?? []) as any[]) {
    const a = animalPorId.get(ad.animal_id)
    if (!a) continue
    ;(animaisPorPessoa[ad.pessoa_id] ??= []).push({ nome: a.nome, especie: a.especie, etapa: ad.etapa })
  }

  return <PessoasLista pessoas={(pessoas ?? []) as any[]} cargos={(cargos ?? []) as any[]} animaisPorPessoa={animaisPorPessoa} />
}
