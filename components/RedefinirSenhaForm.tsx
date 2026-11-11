// Local no projeto: components/RedefinirSenhaForm.tsx (arquivo novo)
// Tela aberta pelo link do e-mail: a pessoa escolhe a nova senha.
'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import Logo from './Logo'

export default function RedefinirSenhaForm() {
  const router = useRouter()
  const supabase = createClient()
  const [senha, setSenha] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  async function salvar(e: React.FormEvent) {
    e.preventDefault()
    if (senha.length < 8) { setErro('A senha deve ter pelo menos 8 caracteres.'); return }
    if (senha !== confirmar) { setErro('As senhas não são iguais.'); return }
    setSalvando(true); setErro(null)
    const { error } = await supabase.auth.updateUser({ password: senha })
    if (error) { setSalvando(false); setErro(error.message); return }
    await supabase.auth.signOut()
    router.replace('/login?aviso=senha')
    router.refresh()
  }

  return (
    <form className="form-card login-card" onSubmit={salvar}>
      <div className="login-marca"><Logo size={44} /> SIGOA</div>
      <h1>Nova senha</h1>
      <p style={{ marginBottom: 18 }}>Escolha uma senha nova, com pelo menos 8 caracteres.</p>
      <div className="field"><label>Nova senha</label><input type="password" autoComplete="new-password" value={senha} onChange={(e) => setSenha(e.target.value)} /></div>
      <div className="field"><label>Repita a nova senha</label><input type="password" autoComplete="new-password" value={confirmar} onChange={(e) => setConfirmar(e.target.value)} /></div>
      <button className="btn" type="submit" disabled={salvando} style={{ width: '100%' }}>{salvando ? 'Salvando...' : 'Salvar nova senha'}</button>
      {erro && <p className="erro-form">{erro}</p>}
    </form>
  )
}
