// Local no projeto: app/pessoas/page.tsx (SUBSTITUA o arquivo existente)
import { createClient } from '@/utils/supabase/server'
import PessoasLista from '@/components/PessoasLista'

export default async function PessoasPage() {
  const supabase = await createClient()
  const { data: cargos } = await supabase.from('cargos').select('*').order('nome')
  const { data: pessoas } = await supabase.from('vw_pessoas_com_cargos').select('*').order('nome')

  // quantos animais cada pessoa já adotou
  const { data: adotados } = await supabase.from('adocoes').select('pessoa_id').eq('etapa', 'adotado').not('pessoa_id', 'is', null)
  const adotadosPorPessoa: Record<string, number> = {}
  for (const x of (adotados ?? []) as any[]) adotadosPorPessoa[x.pessoa_id] = (adotadosPorPessoa[x.pessoa_id] ?? 0) + 1

  return <PessoasLista pessoas={(pessoas ?? []) as any[]} cargos={(cargos ?? []) as any[]} adotadosPorPessoa={adotadosPorPessoa} />
}
