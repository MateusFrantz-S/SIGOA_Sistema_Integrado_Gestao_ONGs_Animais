// Local no projeto: utils/email.ts (arquivo novo)
// Envio de e-mail por SMTP (nodemailer). Só roda no servidor.
// Variáveis no .env.local / Vercel (NÃO começam com NEXT_PUBLIC_):
//   SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, EMAIL_REMETENTE, EMAIL_GESTOR
import nodemailer from 'nodemailer'

export function emailConfigurado(): boolean {
  return !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)
}

export type Anexo = { filename: string; content: string; contentType: string }

export async function enviarEmail(opts: { para: string[]; assunto: string; html: string; texto: string; anexos?: Anexo[] }) {
  const porta = Number(process.env.SMTP_PORT || 587)
  const transporte = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: porta,
    secure: porta === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  })
  await transporte.sendMail({
    from: process.env.EMAIL_REMETENTE || process.env.SMTP_USER,
    to: opts.para.join(', '),
    subject: opts.assunto,
    text: opts.texto,
    html: opts.html,
    attachments: opts.anexos,
  })
}
