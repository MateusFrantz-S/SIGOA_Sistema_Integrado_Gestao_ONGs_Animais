// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
import { redirect } from 'next/navigation'
import { exigirAdmin } from '@/utils/permissoes'
import { adminConfigurado, createAdminClient } from '@/utils/supabase/admin'
import UsuariosAdmin from '@/components/UsuariosAdmin'

export default async function UsuariosPage() {
  const admin = await exigirAdmin()
  if (!admin) redirect('/')
  let perfis: any[] = [], convites: any[] = []
  if (adminConfigurado()) {
    const db = createAdminClient()
    perfis = (await db.from('perfis').select('id, email, usuario, nome, papel').order('criado_em' as any)).data ?? []
    convites = (await db.from('convites').select('id, email, criado_em, expira_em').is('usado_em', null).gt('expira_em', new Date().toISOString()).order('criado_em', { ascending: false })).data ?? []
  }
  return (
    <>
      <div className="page-header"><h1>Usuários</h1><p>Crie acessos ou convide pessoas por e-mail</p></div>
      {!adminConfigurado() && <p className="erro-form">Falta configurar a variável SUPABASE_SERVICE_ROLE_KEY (veja o guia).</p>}
      <UsuariosAdmin perfis={perfis} convites={convites} meuId={admin.id} />
    </>
  )
}
