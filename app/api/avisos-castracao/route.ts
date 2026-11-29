// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Chamada todo dia pela Vercel (veja vercel.json). Para cada animal adotado e
// ainda não castrado, envia:
//   - o aviso de 2 semanas, quando faltam 14 dias ou menos para a data prevista;
//   - o aviso do dia, quando a data prevista chegou (recupera até 3 dias de atraso).
// Cada aviso é enviado uma vez só. Exige CRON_SECRET (a Vercel o envia sozinha)
// e SUPABASE_SERVICE_ROLE_KEY (não há usuário logado nessa chamada).
import { NextResponse } from 'next/server'
import { adminConfigurado, createAdminClient } from '@/utils/supabase/admin'
import { emailConfigurado } from '@/utils/email'
import { diasEntre, enviarAvisoCastracao, hojeBrasilia, TipoAviso } from '@/utils/avisosCastracao'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const segredo = process.env.CRON_SECRET
  if (!segredo) return NextResponse.json({ ok: false, erro: 'Defina a variável CRON_SECRET (veja o GUIA-NOVA-ONG.md).' }, { status: 503 })
  if (req.headers.get('authorization') !== `Bearer ${segredo}`) return NextResponse.json({ erro: 'Não autorizado.' }, { status: 401 })
  if (!adminConfigurado()) return NextResponse.json({ ok: false, erro: 'Falta a variável SUPABASE_SERVICE_ROLE_KEY.' }, { status: 503 })
  if (!emailConfigurado()) return NextResponse.json({ ok: false, erro: 'E-mail não configurado (faltam as variáveis SMTP_*).' }, { status: 503 })

  const db = createAdminClient()
  const hoje = hojeBrasilia()

  const { data: animais, error } = await db.from('animais').select('id, nome, data_castracao_prevista').eq('castrado', false).not('data_castracao_prevista', 'is', null)
  if (error) return NextResponse.json({ ok: false, erro: error.message }, { status: 500 })

  const ids = (animais ?? []).map((a: any) => a.id)
  const { data: adocoes } = ids.length
    ? await db.from('adocoes').select('animal_id, pessoas(nome, email)').eq('etapa', 'adotado').in('animal_id', ids)
    : { data: [] as any[] }
  const adotantePorAnimal = new Map<string, { nome: string; email: string | null } | null>()
  for (const ad of (adocoes ?? []) as any[]) adotantePorAnimal.set(ad.animal_id, ad.pessoas ?? null)

  const resultado: { animal: string; tipo: string; enviado: boolean; motivo?: string }[] = []
  for (const a of (animais ?? []) as any[]) {
    if (!adotantePorAnimal.has(a.id)) continue // só animais adotados
    const dias = diasEntre(hoje, a.data_castracao_prevista) // dias que faltam (negativo = atrasado)
    let tipo: TipoAviso | null = null
    if (dias <= 0 && dias >= -3) tipo = 'no_dia'
    else if (dias > 0 && dias <= 14) tipo = 'duas_semanas'
    if (!tipo) continue
    const r = await enviarAvisoCastracao(db, tipo, a, adotantePorAnimal.get(a.id) ?? null)
    resultado.push({ animal: a.nome, tipo, enviado: r.enviado, motivo: r.motivo })
  }
  return NextResponse.json({ ok: true, data: hoje, avaliados: ids.length, avisos: resultado })
}
