// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Só o ADMINISTRADOR: criar convite (POST) e cancelar convite (DELETE).
// O convite é um link único (uso único, vale 7 dias) enviado por e-mail.
import { randomBytes } from 'crypto'
import { NextResponse } from 'next/server'
import { exigirAdmin, origemDoSite } from '@/utils/permissoes'
import { adminConfigurado, createAdminClient } from '@/utils/supabase/admin'
import { emailConfigurado, enviarEmail } from '@/utils/email'
import { emailComBotao } from '@/utils/emailModelo'

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(req: Request) {
  const admin = await exigirAdmin()
  if (!admin) return NextResponse.json({ erro: 'Apenas o administrador pode convidar.' }, { status: 403 })
  if (!adminConfigurado()) return NextResponse.json({ erro: 'Falta a variável SUPABASE_SERVICE_ROLE_KEY no servidor.' }, { status: 503 })

  const { email: bruto } = await req.json().catch(() => ({}))
  const email = String(bruto ?? '').trim().toLowerCase()
  if (!REGEX_EMAIL.test(email)) return NextResponse.json({ erro: 'E-mail inválido.' }, { status: 400 })

  const db = createAdminClient()
  const { data: existente } = await db.from('perfis').select('id').eq('email', email).maybeSingle()
  if (existente) return NextResponse.json({ erro: 'Já existe um usuário com esse e-mail.' }, { status: 409 })

  await db.from('convites').delete().eq('email', email).is('usado_em', null) // só um convite aberto por e-mail
  const token = randomBytes(24).toString('hex')
  const { error } = await db.from('convites').insert({ email, token, criado_por: admin.id })
  if (error) return NextResponse.json({ erro: error.message.includes('convites') ? 'Rode o arquivo banco-de-dados/06-usuarios-e-convites.sql no Supabase.' : error.message }, { status: 500 })

  const link = `${origemDoSite(req)}/convite/${token}`
  let enviado = false, motivo: string | null = null
  if (!emailConfigurado()) motivo = 'E-mail não configurado (variáveis SMTP_*). Copie o link e envie você mesmo.'
  else {
    try {
      const { html, texto } = emailComBotao('Você foi convidado(a) para o SIGOA',
        [`${process.env.NOME_ONG || 'A ONG'} convidou você para usar o SIGOA, o sistema de gestão da ONG.`, 'Clique no botão para criar o seu acesso. O link é pessoal, de uso único e vale por 7 dias.'],
        'Criar meu acesso', link)
      await enviarEmail({ para: [email], assunto: 'Convite para o SIGOA', html, texto })
      enviado = true
    } catch (e: any) { motivo = `Não foi possível enviar o e-mail (${e?.message ?? 'erro'}). Copie o link e envie você mesmo.` }
  }
  return NextResponse.json({ ok: true, link, enviado, motivo })
}

export async function DELETE(req: Request) {
  const admin = await exigirAdmin()
  if (!admin) return NextResponse.json({ erro: 'Apenas o administrador pode cancelar convites.' }, { status: 403 })
  if (!adminConfigurado()) return NextResponse.json({ erro: 'Falta a variável SUPABASE_SERVICE_ROLE_KEY no servidor.' }, { status: 503 })
  const { id } = await req.json().catch(() => ({}))
  if (typeof id !== 'string') return NextResponse.json({ erro: 'Convite inválido.' }, { status: 400 })
  const { error } = await createAdminClient().from('convites').delete().eq('id', id).is('usado_em', null)
  if (error) return NextResponse.json({ erro: error.message }, { status: 400 })
  return NextResponse.json({ ok: true })
}
