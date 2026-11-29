// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Login com USUÁRIO ou E-MAIL. Se for um usuário (sem @), o servidor descobre o
// e-mail dele (o e-mail nunca é mostrado ao visitante) e faz o login normal.
import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { adminConfigurado, createAdminClient } from '@/utils/supabase/admin'

export async function POST(req: Request) {
  const { identificador, senha } = await req.json().catch(() => ({}))
  if (typeof identificador !== 'string' || typeof senha !== 'string' || !identificador.trim() || !senha) {
    return NextResponse.json({ erro: 'Informe o usuário (ou e-mail) e a senha.' }, { status: 400 })
  }
  const informado = identificador.trim()
  let email = informado

  if (!informado.includes('@')) {
    if (!adminConfigurado()) {
      return NextResponse.json({ erro: 'Login por usuário não está ativado neste site (falta SUPABASE_SERVICE_ROLE_KEY). Entre usando o e-mail.' }, { status: 503 })
    }
    const { data } = await createAdminClient().from('perfis').select('email').eq('usuario', informado.toLowerCase()).maybeSingle()
    if (!data?.email) return NextResponse.json({ erro: 'Usuário ou senha incorretos.' }, { status: 401 })
    email = data.email
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password: senha })
  if (error) {
    const m = error.message.toLowerCase()
    return NextResponse.json({ erro: m.includes('invalid login') ? 'Usuário ou senha incorretos.' : m.includes('confirm') ? 'Este e-mail ainda não foi confirmado. Peça ao administrador.' : 'Não foi possível entrar: ' + error.message }, { status: 401 })
  }
  return NextResponse.json({ ok: true })
}
