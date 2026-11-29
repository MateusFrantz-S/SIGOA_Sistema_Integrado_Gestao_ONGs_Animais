// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Chamado quando um animal NÃO castrado é adotado. Envia o e-mail de aviso ao
// adotante e à gestão da ONG. Se a castração já estiver a 14 dias ou menos, o
// aviso de "2 semanas" é dado como coberto por este e-mail. Só usuários logados.
import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { emailConfigurado } from '@/utils/email'
import { diasEntre, enviarAvisoCastracao, hojeBrasilia, marcarAviso } from '@/utils/avisosCastracao'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()
  if (!auth.user) return NextResponse.json({ erro: 'Não autenticado.' }, { status: 401 })

  const { animalId } = await req.json().catch(() => ({}))
  if (typeof animalId !== 'string' || !UUID.test(animalId)) return NextResponse.json({ erro: 'Animal inválido.' }, { status: 400 })

  if (!emailConfigurado()) {
    return NextResponse.json({ enviado: false, motivo: 'E-mail não configurado (faltam as variáveis SMTP_*). A adoção foi salva normalmente.' }, { status: 200 })
  }

  const { data: animal } = await supabase.from('animais').select('id, nome, castrado, data_castracao_prevista').eq('id', animalId).single()
  if (!animal) return NextResponse.json({ erro: 'Animal não encontrado.' }, { status: 404 })
  if (animal.castrado) return NextResponse.json({ enviado: false, motivo: 'O animal já é castrado.' })
  if (!animal.data_castracao_prevista) return NextResponse.json({ enviado: false, motivo: 'O animal não tem data prevista de castração.' })

  const { data: adocao } = await supabase.from('adocoes').select('id, pessoas(nome, email)').eq('animal_id', animalId).eq('etapa', 'adotado').order('atualizado_em', { ascending: false }).limit(1).maybeSingle()
  const adotante = (adocao?.pessoas ?? null) as unknown as { nome: string; email: string | null } | null

  const r = await enviarAvisoCastracao(supabase, 'adocao', { id: animal.id, nome: animal.nome, data_castracao_prevista: animal.data_castracao_prevista }, adotante)
  if (r.enviado) {
    // se a castração está a 14 dias ou menos, este e-mail já vale como o aviso de 2 semanas
    const dias = diasEntre(hojeBrasilia(), animal.data_castracao_prevista)
    if (dias <= 14) await marcarAviso(supabase, animal.id, 'duas_semanas', animal.data_castracao_prevista)
  }
  return NextResponse.json(r)
}
