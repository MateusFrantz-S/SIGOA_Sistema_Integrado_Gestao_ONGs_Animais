// Local no projeto: utils/emailModelo.ts (arquivo novo)
// Modelo simples de e-mail com um botão. O texto é "escapado" para evitar HTML injetado.
const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function emailComBotao(titulo: string, paragrafos: string[], rotulo: string, link: string) {
  const nomeOng = process.env.NOME_ONG || 'SIGOA'
  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;color:#222">
<h2 style="margin:0 0 12px">🐾 ${esc(titulo)}</h2>
${paragrafos.map((p) => `<p>${esc(p)}</p>`).join('')}
<p><a href="${esc(link)}" style="display:inline-block;padding:11px 18px;background:#7c5cdb;color:#fff;text-decoration:none;border-radius:8px;font-weight:bold">${esc(rotulo)}</a></p>
<p style="font-size:13px;color:#666">Se o botão não abrir, copie e cole este endereço no navegador:<br>${esc(link)}</p>
<p style="font-size:13px;color:#666">${esc(nomeOng)}</p></div>`
  const texto = [titulo, '', ...paragrafos, '', `${rotulo}: ${link}`, '', nomeOng].join('\n')
  return { html, texto }
}
