// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Funções puras para o lembrete de castração: texto do mês, links de
// calendário (Google e Outlook) e arquivo .ics (abre em qualquer calendário,
// inclusive Outlook, Google, Apple).

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']

/** "2026-11-15" -> "novembro de 2026" */
export function mesPorExtenso(iso: string): string {
  const [ano, mes] = iso.split('-').map(Number)
  return `${MESES[mes - 1]} de ${ano}`
}

/** "2026-11-15" -> "15/11/2026" */
export function dataBR(iso: string): string {
  const [ano, mes, dia] = iso.split('-')
  return `${dia}/${mes}/${ano}`
}

function somarUmDia(iso: string): string {
  const d = new Date(iso + 'T00:00:00Z')
  d.setUTCDate(d.getUTCDate() + 1)
  return d.toISOString().slice(0, 10)
}

export type DadosLembrete = {
  nomeAnimal: string
  dataPrevista: string // AAAA-MM-DD
  nomeAdotante?: string
  nomeOng: string
}

export function tituloEvento(d: DadosLembrete) {
  return `Castração de ${d.nomeAnimal}`
}
export function descricaoEvento(d: DadosLembrete) {
  return `Lembrete: ${d.nomeAnimal} precisa ser castrado(a) até ${dataBR(d.dataPrevista)}. Agende com o veterinário e avise a ${d.nomeOng}.`
}

/** Evento de dia inteiro no Google Agenda. */
export function linkGoogle(d: DadosLembrete): string {
  const ini = d.dataPrevista.replaceAll('-', '')
  const fim = somarUmDia(d.dataPrevista).replaceAll('-', '')
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: tituloEvento(d),
    dates: `${ini}/${fim}`,
    details: descricaoEvento(d),
  })
  return `https://calendar.google.com/calendar/render?${q.toString()}`
}

/** Evento de dia inteiro no Outlook (pessoal/Microsoft 365 na web). */
export function linkOutlook(d: DadosLembrete): string {
  const q = new URLSearchParams({
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: tituloEvento(d),
    body: descricaoEvento(d),
    startdt: d.dataPrevista,
    enddt: somarUmDia(d.dataPrevista),
    allday: 'true',
  })
  return `https://outlook.live.com/calendar/0/deeplink/compose?${q.toString()}`
}

const esc = (t: string) => t.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

/** Conteúdo do arquivo .ics: evento de dia inteiro com alarmes 7 e 1 dia antes. */
export function gerarICS(d: DadosLembrete, uid: string): string {
  const agora = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const linhas = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SIGOA//Lembrete de castracao//PT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}@sigoa`,
    `DTSTAMP:${agora}`,
    `DTSTART;VALUE=DATE:${d.dataPrevista.replaceAll('-', '')}`,
    `DTEND;VALUE=DATE:${somarUmDia(d.dataPrevista).replaceAll('-', '')}`,
    `SUMMARY:${esc(tituloEvento(d))}`,
    `DESCRIPTION:${esc(descricaoEvento(d))}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(tituloEvento(d))}`, 'TRIGGER:-P7D', 'END:VALARM',
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(tituloEvento(d))}`, 'TRIGGER:-P1D', 'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  return linhas.join('\r\n') + '\r\n'
}
