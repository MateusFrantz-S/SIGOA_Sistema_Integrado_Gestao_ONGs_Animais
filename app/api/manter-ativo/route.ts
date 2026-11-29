// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Chamada todo dia pela Vercel (veja vercel.json). Faz uma consulta mínima ao
// Supabase para o banco não ser pausado por inatividade (plano grátis: 7 dias).
// Se a variável CRON_SECRET existir, só aceita quem enviar essa senha — a
// Vercel envia sozinha. Não precisa de login (ver utils/supabase/proxy.ts).
import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { SUPABASE_URL, SUPABASE_KEY } from '@/utils/supabase/config'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const segredo = process.env.CRON_SECRET
  if (segredo && req.headers.get('authorization') !== `Bearer ${segredo}`) {
    return NextResponse.json({ erro: 'Não autorizado.' }, { status: 401 })
  }
  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)
  const { data, error } = await supabase.rpc('manter_ativo')
  if (error) {
    return NextResponse.json({ ok: false, erro: error.message, dica: 'Rode banco-de-dados/05-manter-ativo.sql no Supabase.' }, { status: 500 })
  }
  return NextResponse.json({ ok: true, banco: data, site: new Date().toISOString() })
}
