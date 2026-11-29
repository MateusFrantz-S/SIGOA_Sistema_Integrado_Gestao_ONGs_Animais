// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Formulário de login com USUÁRIO ou E-MAIL e senha, e link "Esqueci a senha".
// O login passa pela rota /api/entrar (o servidor descobre o e-mail do usuário).
'use client'
import { useState } from 'react'
import CampoSenha from './CampoSenha'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Logo from './Logo'

const AVISOS: Record<string, string> = {
  link: 'Este link é inválido ou expirou. Peça um novo em "Esqueci a senha".',
  senha: 'Senha alterada com sucesso. Entre com a nova senha.',
  convite: 'Conta criada! Entre com o usuário e a senha que você escolheu.',
}

export default function LoginForm({ aviso }: { aviso?: string }) {
  const router = useRouter()
  const [identificador, setIdentificador] = useState('')
  const [senha, setSenha] = useState('')
  const [entrando, setEntrando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function entrar(e: React.FormEvent) {
    e.preventDefault()
    if (!identificador.trim() || !senha) { setErro('Informe o usuário (ou e-mail) e a senha.'); return }
    setEntrando(true); setErro(null)
    try {
      const r = await fetch('/api/entrar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identificador, senha }) })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) { setEntrando(false); setErro(j.erro || 'Não foi possível entrar.'); return }
    } catch {
      setEntrando(false); setErro('Sem conexão com o servidor. Tente de novo.'); return
    }
    router.replace('/')
    router.refresh()
  }

  return (
    <form className="form-card login-card" onSubmit={entrar}>
      <div className="login-marca"><Logo size={44} /> SIGOA</div>
      <h1>Entrar</h1>
      <p style={{ marginBottom: 18 }}>Acesso restrito. Use o seu usuário (ou e-mail) e a senha.</p>
      {aviso && AVISOS[aviso] && <p className="aviso-ok">{AVISOS[aviso]}</p>}
      <div className="field">
        <label>Usuário ou e-mail</label>
        <input autoComplete="username" autoCapitalize="none" value={identificador} onChange={(e) => setIdentificador(e.target.value)} placeholder="seu.usuario ou voce@email.com" />
      </div>
      <div className="field">
        <label>Senha</label>
        <CampoSenha autoComplete="current-password" value={senha} onChange={(v) => setSenha(v)} placeholder="Sua senha" />
      </div>
      <button className="btn" type="submit" disabled={entrando} style={{ width: '100%' }}>{entrando ? 'Entrando...' : 'Entrar'}</button>
      <p style={{ marginTop: 14, textAlign: 'center', fontSize: 13 }}><Link href="/esqueci-senha" className="link-sutil">Esqueci a senha</Link></p>
      {erro && <p className="erro-form">{erro}</p>}
    </form>
  )
}
