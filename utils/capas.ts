// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Descobre a foto de capa de cada animal (a marcada como capa; se não houver,
// a primeira foto enviada). Se a tabela de fotos ainda não existe, devolve vazio
// e as telas mostram o emoji normalmente.
import type { SupabaseClient } from '@supabase/supabase-js'

export async function buscarCapas(supabase: SupabaseClient): Promise<Record<string, string>> {
  let { data, error }: { data: any[] | null; error: any } = await supabase
    .from('animal_fotos').select('animal_id, url, url_miniatura, capa, criado_em').order('criado_em')
  if (error) {
    // coluna "capa" ainda não criada (02-fotos-animais.sql): tenta sem ela
    const r = await supabase.from('animal_fotos').select('animal_id, url, url_miniatura, criado_em').order('criado_em')
    data = r.data; error = r.error
  }
  if (error || !data) return {}
  const mapa: Record<string, string> = {}
  const tinhaCapa = new Set<string>()
  for (const f of data) {
    const endereco = (f.url_miniatura || f.url) as string
    if (f.capa) { mapa[f.animal_id] = endereco; tinhaCapa.add(f.animal_id) }
    else if (!tinhaCapa.has(f.animal_id) && !mapa[f.animal_id]) mapa[f.animal_id] = endereco
  }
  return mapa
}
