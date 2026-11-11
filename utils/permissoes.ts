// Local no projeto: utils/permissoes.ts (arquivo novo)
// Descobre quem está logado e se é administrador (tabela "perfis").
import { createClient } from '@/utils/supabase/server'

export type Perfil = { id: string; email: string; usuario: string; nome: string | null; papel: 'admin' | 'usuario' }

export async function usuarioAtual(): Promise<{ id: string; email: string | undefined; perfil: Perfil | null } | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data } = await supabase.from('perfis').select('id, email, usuario, nome, papel').eq('id', user.id).maybeSingle()
  return { id: user.id, email: user.email, perfil: (data as Perfil | null) ?? null }
}

/** Devolve o administrador logado, ou null se não for administrador. */
export async function exigirAdmin() {
  const u = await usuarioAtual()
  return u?.perfil?.papel === 'admin' ? u : null
}

/** Endereço do site (para montar links nos e-mails). */
export function origemDoSite(req: Request): string {
  return (process.env.SITE_URL || req.headers.get('origin') || new URL(req.url).origin).replace(/\/$/, '')
}
