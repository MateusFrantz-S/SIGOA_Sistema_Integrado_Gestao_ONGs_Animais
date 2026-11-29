// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Mantém o kanban de Adoções coerente com o Controle clínico:
//  - animal com tratamento em andamento  -> "Em tratamento clínico"
//  - todos os tratamentos concluídos     -> "Em processo de adoção" (se já há
//    adotante vinculado) ou "Aguardando adoção" (se não há)
// Animais já "Adotado" não são alterados.
import type { SupabaseClient } from '@supabase/supabase-js'

export async function sincronizarAdocaoComClinico(supabase: SupabaseClient, animalId: string): Promise<string | null> {
  const { count, error: e1 } = await supabase
    .from('tratamentos').select('id', { count: 'exact', head: true })
    .eq('animal_id', animalId).neq('etapa', 'concluido')
  if (e1) return e1.message

  const { data: adocoes, error: e2 } = await supabase
    .from('adocoes').select('id, pessoa_id, etapa')
    .eq('animal_id', animalId).neq('etapa', 'adotado')
  if (e2) return e2.message
  const adocao = adocoes?.[0]
  if (!adocao) return null

  const nova = (count ?? 0) > 0
    ? 'em_tratamento_clinico'
    : adocao.pessoa_id ? 'em_processo_adocao' : 'aguardando_adocao'
  if (nova === adocao.etapa) return null

  const { error: e3 } = await supabase.from('adocoes').update({ etapa: nova }).eq('id', adocao.id)
  return e3 ? e3.message : null
}
