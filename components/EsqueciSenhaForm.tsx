// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
'use client'
import { useState } from 'react'
import Link from 'next/link'
import Logo from './Logo'

export default function EsqueciSenhaForm() {
  const [identificador, setIdentificador] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    if (!identificador.trim()) { setErro('Informe o usuário ou o e-mail.'); return }
    setEnviando(true); setErro(null)
    try {
      const r = await fetch('/api/esqueci-senha', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identificador }) })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) setErro(j.erro || 'Não foi possível enviar.')
      else setEnviado(true)
    } catch { setErro('Sem conexão com o servidor. Tente de novo.') }
    setEnviando(false)
  }

  return (
    <form className="form-card login-card" onSubmit={enviar}>
      <div className="login-marca"><Logo size={44} /> SIGOA</div>
      <h1>Esqueci a senha</h1>
      {enviado ? (
        <>
          <p className="aviso-ok">Se existir uma conta com esses dados, enviamos um e-mail com o link para criar uma nova senha. Confira também a caixa de spam.</p>
          <p style={{ textAlign: 'center' }}><Link href="/login" className="link-sutil">Voltar para o login</Link></p>
        </>
      ) : (
        <>
          <p style={{ marginBottom: 18 }}>Informe o seu usuário ou e-mail. Enviaremos um link para você escolher uma nova senha.</p>
          <div className="field">
            <label>Usuário ou e-mail</label>
            <input autoCapitalize="none" value={identificador} onChange={(e) => setIdentificador(e.target.value)} placeholder="seu.usuario ou voce@email.com" />
          </div>
          <button className="btn" type="submit" disabled={enviando} style={{ width: '100%' }}>{enviando ? 'Enviando...' : 'Enviar link'}</button>
          <p style={{ marginTop: 14, textAlign: 'center', fontSize: 13 }}><Link href="/login" className="link-sutil">Voltar para o login</Link></p>
          {erro && <p className="erro-form">{erro}</p>}
        </>
      )}
    </form>
  )
}
