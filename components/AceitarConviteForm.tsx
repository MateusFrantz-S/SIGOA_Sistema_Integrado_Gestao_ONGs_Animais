// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Quem recebeu o convite escolhe nome, usuário e senha.
'use client'
import { useState } from 'react'
import CampoSenha from './CampoSenha'
import { useRouter } from 'next/navigation'
import Logo from './Logo'

export default function AceitarConviteForm({ token, email }: { token: string; email: string }) {
  const router = useRouter()
  const [nome, setNome] = useState('')
  const [usuario, setUsuario] = useState('')
  const [senha, setSenha] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function criar(e: React.FormEvent) {
    e.preventDefault()
    if (!/^[a-z0-9._-]{3,30}$/.test(usuario.trim().toLowerCase())) { setErro('Usuário: 3 a 30 caracteres, só letras minúsculas, números, ponto, hífen e sublinhado.'); return }
    if (senha.length < 8) { setErro('A senha deve ter pelo menos 8 caracteres.'); return }
    if (senha !== confirmar) { setErro('As senhas não são iguais.'); return }
    setSalvando(true); setErro(null)
    try {
      const r = await fetch('/api/convite/aceitar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, nome, usuario, senha }) })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) { setSalvando(false); setErro(j.erro || 'Não foi possível criar a conta.'); return }
    } catch { setSalvando(false); setErro('Sem conexão com o servidor. Tente de novo.'); return }
    router.replace('/login?aviso=convite')
  }

  return (
    <form className="form-card login-card" onSubmit={criar}>
      <div className="login-marca"><Logo size={44} /> SIGOA</div>
      <h1>Criar meu acesso</h1>
      <p style={{ marginBottom: 18 }}>Você foi convidado(a) com o e-mail <strong>{email}</strong>. Escolha como vai entrar no sistema.</p>
      <div className="field"><label>Seu nome</label><input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex: Maria Silva" /></div>
      <div className="field"><label>Usuário (para entrar)</label><input autoCapitalize="none" value={usuario} onChange={(e) => setUsuario(e.target.value)} placeholder="Ex: maria.silva" /></div>
      <div className="field"><label>Senha</label><CampoSenha autoComplete="new-password" value={senha} onChange={(v) => setSenha(v)} /></div>
      <div className="field"><label>Repita a senha</label><CampoSenha autoComplete="new-password" value={confirmar} onChange={(v) => setConfirmar(v)} /></div>
      <button className="btn" type="submit" disabled={salvando} style={{ width: '100%' }}>{salvando ? 'Criando...' : 'Criar acesso'}</button>
      {erro && <p className="erro-form">{erro}</p>}
    </form>
  )
}
