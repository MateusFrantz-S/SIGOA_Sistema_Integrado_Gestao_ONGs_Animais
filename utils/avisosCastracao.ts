// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Avisos de castração por e-mail. Três momentos:
//   'adocao'       — logo que o animal (não castrado) é adotado
//   'duas_semanas' — 14 dias antes da data prevista
//   'no_dia'       — no dia previsto
// Cada e-mail vai para o adotante (se tiver e-mail) e para a gestão da ONG
// (variável EMAIL_GESTOR) e leva os botões de Google Agenda / Outlook e o .ics.
// A tabela castracao_avisos (03-avisos-castracao.sql) impede e-mail repetido.
import type { SupabaseClient } from '@supabase/supabase-js'
import { emailConfigurado, enviarEmail } from './email'
import { dataBR, gerarICS, linkGoogle, linkOutlook, mesPorExtenso } from './calendario'

export type TipoAviso = 'adocao' | 'duas_semanas' | 'no_dia'
export type AnimalAviso = { id: string; nome: string; data_castracao_prevista: string }
export type AdotanteAviso = { nome: string; email: string | null } | null

const NOME_ONG = process.env.NOME_ONG || 'ONG'
const html = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Data de hoje (AAAA-MM-DD) no horário de Brasília. */
export function hojeBrasilia(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
}

/** Dias entre duas datas AAAA-MM-DD (b - a). */
export function diasEntre(a: string, b: string): number {
  const [ya, ma, da] = a.split('-').map(Number)
  const [yb, mb, db] = b.split('-').map(Number)
  return Math.round((Date.UTC(yb, mb - 1, db) - Date.UTC(ya, ma - 1, da)) / 86400000)
}

function textos(tipo: TipoAviso, nomeAnimal: string, prevista: string) {
  const mes = mesPorExtenso(prevista)
  const data = dataBR(prevista)
  if (tipo === 'adocao') return {
    assunto: `Lembrete: ${nomeAnimal} precisa ser castrado(a) em ${mes}`,
    titulo: '🐾 Lembrete de castração',
    frase: `${nomeAnimal} foi adotado(a) e ainda não é castrado(a). A castração deve ser feita em ${mes} (previsão: ${data}).`,
  }
  if (tipo === 'duas_semanas') return {
    assunto: `Faltam 2 semanas para a castração de ${nomeAnimal} (${data})`,
    titulo: '🐾 Faltam 2 semanas para a castração',
    frase: `Faltam 2 semanas para a castração de ${nomeAnimal}, prevista para ${data}. Agende a cirurgia com a clínica veterinária.`,
  }
  return {
    assunto: `Hoje é o dia previsto da castração de ${nomeAnimal}`,
    titulo: '🐾 Hoje é o dia da castração',
    frase: `Hoje (${data}) é o dia previsto para a castração de ${nomeAnimal}. Se a cirurgia já foi feita, avise a ONG para atualizar o cadastro.`,
  }
}

/** Já foi enviado (ou marcado como tratado) esse aviso para essa data prevista? */
async function jaEnviado(db: SupabaseClient, animalId: string, tipo: TipoAviso, prevista: string): Promise<boolean> {
  const { data } = await db.from('castracao_avisos').select('id').eq('animal_id', animalId).eq('tipo', tipo).eq('data_prevista', prevista).limit(1)
  return !!data && data.length > 0
}

/** Marca um aviso como tratado sem enviar (ex.: o aviso de 2 semanas já está coberto pelo e-mail da adoção). */
export async function marcarAviso(db: SupabaseClient, animalId: string, tipo: TipoAviso, prevista: string) {
  await db.from('castracao_avisos').upsert({ animal_id: animalId, tipo, data_prevista: prevista }, { onConflict: 'animal_id,tipo,data_prevista', ignoreDuplicates: true })
}

export async function enviarAvisoCastracao(
  db: SupabaseClient, tipo: TipoAviso, animal: AnimalAviso, adotante: AdotanteAviso,
): Promise<{ enviado: boolean; motivo?: string; destinatarios?: number }> {
  if (!emailConfigurado()) return { enviado: false, motivo: 'E-mail não configurado (faltam as variáveis SMTP_*).' }
  const prevista = animal.data_castracao_prevista
  if (await jaEnviado(db, animal.id, tipo, prevista)) return { enviado: false, motivo: 'Esse aviso já foi enviado antes.' }

  const gestores = (process.env.EMAIL_GESTOR || '').split(',').map((e) => e.trim()).filter(Boolean)
  const destinatarios = Array.from(new Set([...(adotante?.email ? [adotante.email.trim()] : []), ...gestores]))
  if (destinatarios.length === 0) return { enviado: false, motivo: 'Sem e-mail do adotante e sem EMAIL_GESTOR configurado.' }

  const d = { nomeAnimal: animal.nome, dataPrevista: prevista, nomeAdotante: adotante?.nome, nomeOng: NOME_ONG }
  const t = textos(tipo, animal.nome, prevista)
  const g = linkGoogle(d), o = linkOutlook(d)
  const texto = [
    adotante ? `Olá, ${adotante.nome}!` : 'Olá!', '', t.frase, '',
    `Adicionar ao Google Agenda: ${g}`, `Adicionar ao Outlook: ${o}`,
    'O arquivo .ics anexo também abre em qualquer calendário.', '', NOME_ONG,
  ].join('\n')
  const botao = (href: string, rot: string, cor: string) => `<a href="${html(href)}" style="display:inline-block;margin:4px 6px 4px 0;padding:10px 16px;background:${cor};color:#fff;text-decoration:none;border-radius:8px;font-weight:bold">${rot}</a>`
  const corpo = `<div style="font-family:Arial,sans-serif;max-width:560px;color:#222">
<h2 style="margin:0 0 12px">${t.titulo}</h2>
<p>${adotante ? `Olá, <strong>${html(adotante.nome)}</strong>!` : 'Olá!'}</p>
<p>${html(t.frase)}</p>
<p>Adicione o lembrete ao seu calendário:</p>
<p>${botao(g, 'Google Agenda', '#4285f4')}${botao(o, 'Outlook', '#0a64ad')}</p>
<p style="font-size:13px;color:#666">O arquivo <em>castracao.ics</em> em anexo também abre em qualquer calendário (Outlook, Google, Apple).</p>
<p style="font-size:13px;color:#666">${html(NOME_ONG)}</p></div>`

  try {
    await enviarEmail({
      para: destinatarios, assunto: t.assunto, html: corpo, texto,
      anexos: [{ filename: 'castracao.ics', content: gerarICS(d, animal.id), contentType: 'text/calendar; charset=utf-8; method=PUBLISH' }],
    })
  } catch (e: any) {
    return { enviado: false, motivo: `Falha ao enviar o e-mail: ${e?.message ?? 'erro desconhecido'}` }
  }
  await marcarAviso(db, animal.id, tipo, prevista)
  return { enviado: true, destinatarios: destinatarios.length }
}
