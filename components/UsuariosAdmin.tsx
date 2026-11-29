// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Painel do administrador: criar usuário, convidar por e-mail, remover.
'use client'
import { useState } from 'react'
import CampoSenha from './CampoSenha'
import { useRouter } from 'next/navigation'

type Perfil = { id: string; email: string; usuario: string; nome: string | null; papel: string }
type Convite = { id: string; email: string; criado_em: string; expira_em: string }

async function chamar(url: string, metodo: string, corpo: unknown) {
  const r = await fetch(url, { method: metodo, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) })
  const j = await r.json().catch(() => ({}))
  return { ok: r.ok, j }
}

export default function UsuariosAdmin({ perfis, convites, meuId }: { perfis: Perfil[]; convites: Convite[]; meuId: string }) {
  const router = useRouter()
  const [msg, setMsg] = useState<string | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [link, setLink] = useState<string | null>(null)
  const [ocupado, setOcupado] = useState(false)
  const [f, setF] = useState({ nome: '', usuario: '', email: '', senha: '' })
  const [emailConvite, setEmailConvite] = useState('')

  async function criar(e: React.FormEvent) {
    e.preventDefault(); setOcupado(true); setErro(null); setMsg(null); setLink(null)
    const { ok, j } = await chamar('/api/usuarios', 'POST', f)
    setOcupado(false)
    if (!ok) { setErro(j.erro || 'Não foi possível criar.'); return }
    setMsg('Usuário criado.'); setF({ nome: '', usuario: '', email: '', senha: '' }); router.refresh()
  }
  async function convidar(e: React.FormEvent) {
    e.preventDefault(); setOcupado(true); setErro(null); setMsg(null); setLink(null)
    const { ok, j } = await chamar('/api/convites', 'POST', { email: emailConvite })
    setOcupado(false)
    if (!ok) { setErro(j.erro || 'Não foi possível criar o convite.'); return }
    setEmailConvite('')
    setMsg(j.enviado ? 'Convite enviado por e-mail.' : `Convite criado, mas o e-mail não foi enviado${j.motivo ? ` (${j.motivo})` : ''}. Copie o link abaixo e envie você mesmo.`)
    setLink(j.link ?? null); router.refresh()
  }
  async function remover(id: string, nome: string) {
    if (!confirm(`Remover o acesso de ${nome}? Isso não pode ser desfeito.`)) return
    setErro(null); setMsg(null)
    const { ok, j } = await chamar('/api/usuarios', 'DELETE', { id })
    if (!ok) { setErro(j.erro || 'Não foi possível remover.'); return }
    router.refresh()
  }
  async function cancelar(id: string) {
    setErro(null); setMsg(null)
    const { ok, j } = await chamar('/api/convites', 'DELETE', { id })
    if (!ok) { setErro(j.erro || 'Não foi possível cancelar.'); return }
    router.refresh()
  }

  return (
    <>
      {msg && <p className="aviso-ok">{msg}</p>}
      {link && <p className="link-copiar">Link do convite (uso único, vale 7 dias): <br /><code>{link}</code></p>}
      {erro && <p className="erro-form">{erro}</p>}

      <form className="form-card" onSubmit={convidar}>
        <h3>Convidar por e-mail</h3>
        <p style={{ marginBottom: 10 }}>A pessoa recebe um link único para criar o próprio acesso (vê tudo, mas não cria usuários).</p>
        <div className="field"><label>E-mail</label><input type="email" value={emailConvite} onChange={(e) => setEmailConvite(e.target.value)} placeholder="pessoa@email.com" /></div>
        <button className="btn" type="submit" disabled={ocupado}>Enviar convite</button>
      </form>

      <form className="form-card" onSubmit={criar}>
        <h3>Criar usuário agora</h3>
        <div className="field"><label>Nome</label><input value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} /></div>
        <div className="field"><label>Usuário</label><input autoCapitalize="none" value={f.usuario} onChange={(e) => setF({ ...f, usuario: e.target.value })} placeholder="maria.silva" /></div>
        <div className="field"><label>E-mail</label><input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
        <div className="field"><label>Senha inicial (mín. 8 caracteres)</label><CampoSenha autoComplete="new-password" value={f.senha} onChange={(v) => setF({ ...f, senha: v })} /></div>
        <button className="btn" type="submit" disabled={ocupado}>Criar usuário</button>
      </form>

      <div className="form-card">
        <h3>Usuários</h3>
        <table className="tabela-usuarios">
          <thead><tr><th>Nome</th><th>Usuário</th><th>E-mail</th><th>Papel</th><th></th></tr></thead>
          <tbody>
            {perfis.map((p) => (
              <tr key={p.id}>
                <td>{p.nome || '—'}</td><td>{p.usuario}</td><td>{p.email}</td><td>{p.papel === 'admin' ? 'Administrador' : 'Usuário'}</td>
                <td>{p.id !== meuId && p.papel !== 'admin' && <button type="button" className="btn" onClick={() => remover(p.id, p.usuario)}>Remover</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {convites.length > 0 && (
        <div className="form-card">
          <h3>Convites pendentes</h3>
          <table className="tabela-usuarios">
            <tbody>
              {convites.map((c) => (
                <tr key={c.id}><td>{c.email}</td><td>expira em {new Date(c.expira_em).toLocaleDateString('pt-BR')}</td><td><button type="button" className="btn" onClick={() => cancelar(c.id)}>Cancelar</button></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
