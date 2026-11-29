// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Página do link único de convite. Confere no servidor se o convite vale.
import Link from 'next/link'
import AceitarConviteForm from '@/components/AceitarConviteForm'
import { adminConfigurado, createAdminClient } from '@/utils/supabase/admin'

export default async function ConvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  let email: string | null = null
  if (adminConfigurado() && /^[a-f0-9]{48}$/.test(token)) {
    const { data } = await createAdminClient().from('convites').select('email, usado_em, expira_em').eq('token', token).maybeSingle()
    if (data && !data.usado_em && new Date(data.expira_em) > new Date()) email = data.email
  }
  return (
    <div className="login-wrap">
      {email ? <AceitarConviteForm token={token} email={email} /> : (
        <div className="form-card login-card">
          <h1>Convite inválido</h1>
          <p style={{ marginBottom: 16 }}>Este convite já foi usado, expirou ou não existe. Peça um novo ao administrador do sistema.</p>
          <Link href="/login" className="link-sutil">Ir para o login</Link>
        </div>
      )}
    </div>
  )
}
