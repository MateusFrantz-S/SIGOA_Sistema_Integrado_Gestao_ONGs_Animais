// Local no projeto: app/api/lembrete-castracao/route.ts (arquivo novo)
// Chamado quando um animal NÃO castrado é adotado. Envia e-mail ao adotante e
// à gestão da ONG avisando o mês da castração, com links para Google Agenda,
// Outlook e arquivo .ics anexado. Só usuários logados podem chamar.
import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { emailConfigurado, enviarEmail } from '@/utils/email'
import { dataBR, descricaoEvento, gerarICS, linkGoogle, linkOutlook, mesPorExtenso, tituloEvento } from '@/utils/calendario'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const html = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const NOME_ONG = process.env.NOME_ONG || 'ONG'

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

  // Evita e-mail duplicado: se já foi notificado, não envia de novo.
  const { data: lembrete } = await supabase.from('lembretes_castracao').select('id, status').eq('animal_id', animalId).order('criado_em', { ascending: false }).limit(1).maybeSingle()
  if (lembrete && ['notificado', 'confirmado', 'realizado'].includes(lembrete.status)) {
    return NextResponse.json({ enviado: false, motivo: 'O lembrete já foi enviado antes.' })
  }

  const gestores = (process.env.EMAIL_GESTOR || '').split(',').map((e) => e.trim()).filter(Boolean)
  const destinatarios = [...(adotante?.email ? [adotante.email] : []), ...gestores]
  if (destinatarios.length === 0) return NextResponse.json({ enviado: false, motivo: 'Sem e-mail do adotante e sem EMAIL_GESTOR configurado.' })

  const d = { nomeAnimal: animal.nome, dataPrevista: animal.data_castracao_prevista, nomeAdotante: adotante?.nome, nomeOng: NOME_ONG }
  const mes = mesPorExtenso(d.dataPrevista)
  const g = linkGoogle(d), o = linkOutlook(d)
  const assunto = `Lembrete: ${animal.nome} precisa ser castrado(a) em ${mes}`
  const texto = [
    adotante ? `Olá, ${adotante.nome}!` : 'Olá!',
    '',
    `${animal.nome} foi adotado(a) e ainda não é castrado(a). A castração deve ser feita em ${mes} (previsão: ${dataBR(d.dataPrevista)}).`,
    '',
    `Adicionar ao Google Agenda: ${g}`,
    `Adicionar ao Outlook: ${o}`,
    'O arquivo .ics anexo também abre em qualquer calendário.',
    '',
    `${NOME_ONG}`,
  ].join('\n')
  const botao = (href: string, rot: string, cor: string) => `<a href="${html(href)}" style="display:inline-block;margin:4px 6px 4px 0;padding:10px 16px;background:${cor};color:#fff;text-decoration:none;border-radius:8px;font-weight:bold">${rot}</a>`
  const corpo = `<div style="font-family:Arial,sans-serif;max-width:560px;color:#222">
<h2 style="margin:0 0 12px">🐾 Lembrete de castração</h2>
<p>${adotante ? `Olá, <strong>${html(adotante.nome)}</strong>!` : 'Olá!'}</p>
<p><strong>${html(animal.nome)}</strong> foi adotado(a) e ainda não é castrado(a). A castração deve ser feita em <strong>${html(mes)}</strong> (previsão: ${dataBR(d.dataPrevista)}).</p>
<p>Adicione o lembrete ao seu calendário:</p>
<p>${botao(g, 'Google Agenda', '#4285f4')}${botao(o, 'Outlook', '#0a64ad')}</p>
<p style="font-size:13px;color:#666">O arquivo <em>castracao.ics</em> em anexo também abre em qualquer calendário (Outlook, Google, Apple).</p>
<p style="font-size:13px;color:#666">${html(NOME_ONG)}</p></div>`

  try {
    await enviarEmail({
      para: destinatarios, assunto, html: corpo, texto,
      anexos: [{ filename: 'castracao.ics', content: gerarICS(d, animal.id), contentType: 'text/calendar; charset=utf-8; method=PUBLISH' }],
    })
  } catch (e: any) {
    return NextResponse.json({ enviado: false, motivo: `Falha ao enviar o e-mail: ${e?.message ?? 'erro desconhecido'}` }, { status: 502 })
  }

  const hoje = new Date().toISOString().slice(0, 10)
  if (lembrete) await supabase.from('lembretes_castracao').update({ status: 'notificado', data_notificacao: hoje }).eq('id', lembrete.id)
  return NextResponse.json({ enviado: true, destinatarios: destinatarios.length, titulo: tituloEvento(d), descricao: descricaoEvento(d) })
}
