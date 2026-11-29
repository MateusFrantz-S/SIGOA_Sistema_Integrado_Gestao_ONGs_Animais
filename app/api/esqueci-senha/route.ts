// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// "Esqueci a senha": recebe usuário ou e-mail, gera um link de recuperação
// (válido por pouco tempo, uso único) e envia por e-mail pelo SMTP do site.
// A resposta é sempre a mesma, exista ou não o usuário, para não revelar quem tem conta.
import { NextResponse } from 'next/server'
import { adminConfigurado, createAdminClient } from '@/utils/supabase/admin'
import { emailConfigurado, enviarEmail } from '@/utils/email'
import { emailComBotao } from '@/utils/emailModelo'
import { origemDoSite } from '@/utils/permissoes'

export async function POST(req: Request) {
  const { identificador } = await req.json().catch(() => ({}))
  if (typeof identificador !== 'string' || !identificador.trim()) {
    return NextResponse.json({ erro: 'Informe o usuário ou o e-mail.' }, { status: 400 })
  }
  if (!adminConfigurado() || !emailConfigurado()) {
    return NextResponse.json({ erro: 'A recuperação de senha ainda não foi configurada neste site (faltam SUPABASE_SERVICE_ROLE_KEY e/ou as variáveis SMTP_*). Peça ao administrador.' }, { status: 503 })
  }
  const resposta = NextResponse.json({ ok: true })

  try {
    const admin = createAdminClient()
    const informado = identificador.trim()
    let email = informado.toLowerCase()
    if (!informado.includes('@')) {
      const { data } = await admin.from('perfis').select('email').eq('usuario', informado.toLowerCase()).maybeSingle()
      if (!data?.email) return resposta
      email = data.email
    }
    const { data: link, error } = await admin.auth.admin.generateLink({ type: 'recovery', email })
    const token = link?.properties?.hashed_token
    if (error || !token) return resposta

    const url = `${origemDoSite(req)}/auth/confirmar?token_hash=${encodeURIComponent(token)}&type=recovery`
    const { html, texto } = emailComBotao('Redefinir sua senha',
      ['Recebemos um pedido para redefinir a senha da sua conta no SIGOA.', 'Clique no botão para escolher uma nova senha. O link é de uso único e expira em pouco tempo. Se não foi você, ignore este e-mail.'],
      'Escolher nova senha', url)
    await enviarEmail({ para: [email], assunto: 'Redefinição de senha — SIGOA', html, texto })
  } catch {
    // não revela detalhes a quem está pedindo
  }
  return resposta
}
