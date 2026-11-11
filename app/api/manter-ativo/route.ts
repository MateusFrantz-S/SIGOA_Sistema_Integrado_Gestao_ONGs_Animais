// Local no projeto: app/api/manter-ativo/route.ts (arquivo novo)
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
    return NextResponse.json({ ok: false, erro: error.message, dica: 'Rode banco-de-dados/manter-ativo.sql no Supabase.' }, { status: 500 })
  }
  return NextResponse.json({ ok: true, banco: data, site: new Date().toISOString() })
}
