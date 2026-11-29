// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Quem recebeu o convite escolhe usuário e senha. O convite é "gasto" antes de
// criar a conta (uso único); se algo falhar, ele volta a valer.
import { NextResponse } from 'next/server'
import { adminConfigurado, createAdminClient } from '@/utils/supabase/admin'

const REGEX_USUARIO = /^[a-z0-9._-]{3,30}$/

export async function POST(req: Request) {
  if (!adminConfigurado()) return NextResponse.json({ erro: 'Convites não estão ativados neste site (falta SUPABASE_SERVICE_ROLE_KEY).' }, { status: 503 })
  const c = await req.json().catch(() => ({}))
  const token = String(c.token ?? '')
  const nome = String(c.nome ?? '').trim()
  const usuario = String(c.usuario ?? '').trim().toLowerCase()
  const senha = String(c.senha ?? '')
  if (!/^[a-f0-9]{48}$/.test(token)) return NextResponse.json({ erro: 'Convite inválido.' }, { status: 400 })
  if (!REGEX_USUARIO.test(usuario)) return NextResponse.json({ erro: 'Usuário: 3 a 30 caracteres, só letras minúsculas, números, ponto, hífen e sublinhado.' }, { status: 400 })
  if (senha.length < 8) return NextResponse.json({ erro: 'A senha deve ter pelo menos 8 caracteres.' }, { status: 400 })

  const db = createAdminClient()
  const { data: igual } = await db.from('perfis').select('id').eq('usuario', usuario).maybeSingle()
  if (igual) return NextResponse.json({ erro: 'Esse nome de usuário já está em uso. Escolha outro.' }, { status: 409 })

  // "gasta" o convite de forma atômica: só um pedido consegue
  const { data: convite } = await db.from('convites')
    .update({ usado_em: new Date().toISOString() })
    .eq('token', token).is('usado_em', null).gt('expira_em', new Date().toISOString())
    .select('id, email').maybeSingle()
  if (!convite) return NextResponse.json({ erro: 'Este convite já foi usado ou expirou. Peça um novo ao administrador.' }, { status: 410 })

  const { error } = await db.auth.admin.createUser({ email: convite.email, password: senha, email_confirm: true, user_metadata: { usuario, nome } })
  if (error) {
    await db.from('convites').update({ usado_em: null }).eq('id', convite.id)
    return NextResponse.json({ erro: error.message }, { status: 400 })
  }
  return NextResponse.json({ ok: true })
}
