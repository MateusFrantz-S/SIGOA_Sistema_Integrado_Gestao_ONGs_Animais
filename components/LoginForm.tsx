// Local no projeto: components/LoginForm.tsx (arquivo novo)
// Formulário de login (e-mail e senha) usando o Supabase Auth.
'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import Logo from './Logo'

export default function LoginForm() {
  const router = useRouter()
  const supabase = createClient()
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [entrando, setEntrando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function entrar(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim() || !senha) { setErro('Informe o e-mail e a senha.'); return }
    setEntrando(true); setErro(null)
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha })
    if (error) {
      setEntrando(false)
      setErro(error.message.toLowerCase().includes('invalid login')
        ? 'E-mail ou senha incorretos.'
        : error.message.toLowerCase().includes('confirm')
          ? 'Este e-mail ainda não foi confirmado. Peça ao administrador para confirmar o usuário.'
          : 'Não foi possível entrar: ' + error.message)
      return
    }
    router.replace('/')
    router.refresh()
  }

  return (
    <form className="form-card login-card" onSubmit={entrar}>
      <div className="login-marca"><Logo size={44} /> SIGOA</div>
      <h1>Entrar</h1>
      <p style={{ marginBottom: 18 }}>Acesso restrito. Use o e-mail e a senha cadastrados pelo administrador.</p>
      <div className="field">
        <label>E-mail</label>
        <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com" />
      </div>
      <div className="field">
        <label>Senha</label>
        <input type="password" autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Sua senha" />
      </div>
      <button className="btn" type="submit" disabled={entrando} style={{ width: '100%' }}>{entrando ? 'Entrando...' : 'Entrar'}</button>
      {erro && <p className="erro-form">{erro}</p>}
    </form>
  )
}
