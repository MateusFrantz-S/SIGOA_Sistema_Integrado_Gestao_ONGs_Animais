// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Só o ADMINISTRADOR: criar usuário direto (POST) e remover usuário (DELETE).
import { NextResponse } from 'next/server'
import { exigirAdmin } from '@/utils/permissoes'
import { adminConfigurado, createAdminClient } from '@/utils/supabase/admin'

const REGEX_USUARIO = /^[a-z0-9._-]{3,30}$/
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(req: Request) {
  const admin = await exigirAdmin()
  if (!admin) return NextResponse.json({ erro: 'Apenas o administrador pode criar usuários.' }, { status: 403 })
  if (!adminConfigurado()) return NextResponse.json({ erro: 'Falta a variável SUPABASE_SERVICE_ROLE_KEY no servidor.' }, { status: 503 })

  const c = await req.json().catch(() => ({}))
  const nome = String(c.nome ?? '').trim()
  const usuario = String(c.usuario ?? '').trim().toLowerCase()
  const email = String(c.email ?? '').trim().toLowerCase()
  const senha = String(c.senha ?? '')
  if (!REGEX_EMAIL.test(email)) return NextResponse.json({ erro: 'E-mail inválido.' }, { status: 400 })
  if (!REGEX_USUARIO.test(usuario)) return NextResponse.json({ erro: 'Usuário: 3 a 30 caracteres, só letras minúsculas, números, ponto, hífen e sublinhado.' }, { status: 400 })
  if (senha.length < 8) return NextResponse.json({ erro: 'A senha deve ter pelo menos 8 caracteres.' }, { status: 400 })

  const db = createAdminClient()
  const { data: porUsuario } = await db.from('perfis').select('id').eq('usuario', usuario).maybeSingle()
  const { data: porEmail } = await db.from('perfis').select('id').eq('email', email).maybeSingle()
  if (porUsuario || porEmail) return NextResponse.json({ erro: 'Já existe alguém com esse usuário ou e-mail.' }, { status: 409 })

  const { error } = await db.auth.admin.createUser({ email, password: senha, email_confirm: true, user_metadata: { usuario, nome } })
  if (error) return NextResponse.json({ erro: error.message }, { status: 400 })
  return NextResponse.json({ ok: true })
}

export async function DELETE(req: Request) {
  const admin = await exigirAdmin()
  if (!admin) return NextResponse.json({ erro: 'Apenas o administrador pode remover usuários.' }, { status: 403 })
  if (!adminConfigurado()) return NextResponse.json({ erro: 'Falta a variável SUPABASE_SERVICE_ROLE_KEY no servidor.' }, { status: 503 })
  const { id } = await req.json().catch(() => ({}))
  if (typeof id !== 'string') return NextResponse.json({ erro: 'Usuário inválido.' }, { status: 400 })
  if (id === admin.id) return NextResponse.json({ erro: 'Você não pode remover a si mesmo.' }, { status: 400 })

  const db = createAdminClient()
  const { data: alvo } = await db.from('perfis').select('papel').eq('id', id).maybeSingle()
  if (alvo?.papel === 'admin') return NextResponse.json({ erro: 'Não é possível remover um administrador.' }, { status: 400 })
  const { error } = await db.auth.admin.deleteUser(id)
  if (error) return NextResponse.json({ erro: error.message }, { status: 400 })
  return NextResponse.json({ ok: true })
}
