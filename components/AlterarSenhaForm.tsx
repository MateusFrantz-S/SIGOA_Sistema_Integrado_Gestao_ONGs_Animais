// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Quem já está logado troca a própria senha (confirma a senha atual antes).
'use client'
import { useState } from 'react'
import CampoSenha from './CampoSenha'
import { createClient } from '@/utils/supabase/client'

export default function AlterarSenhaForm() {
  const supabase = createClient()
  const [atual, setAtual] = useState('')
  const [nova, setNova] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [ok, setOk] = useState(false)

  async function salvar(e: React.FormEvent) {
    e.preventDefault(); setOk(false)
    if (!atual) { setErro('Informe a senha atual.'); return }
    if (nova.length < 8) { setErro('A nova senha deve ter pelo menos 8 caracteres.'); return }
    if (nova !== confirmar) { setErro('As senhas novas não são iguais.'); return }
    setSalvando(true); setErro(null)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user?.email) { setSalvando(false); setErro('Sessão expirada. Entre novamente.'); return }
    const { error: e1 } = await supabase.auth.signInWithPassword({ email: user.email, password: atual })
    if (e1) { setSalvando(false); setErro('A senha atual está incorreta.'); return }
    const { error: e2 } = await supabase.auth.updateUser({ password: nova })
    setSalvando(false)
    if (e2) { setErro(e2.message); return }
    setAtual(''); setNova(''); setConfirmar(''); setOk(true)
  }

  return (
    <form className="form-card" onSubmit={salvar} style={{ maxWidth: 420 }}>
      <div className="field"><label>Senha atual</label><CampoSenha autoComplete="current-password" value={atual} onChange={(v) => setAtual(v)} /></div>
      <div className="field"><label>Nova senha (mín. 8 caracteres)</label><CampoSenha autoComplete="new-password" value={nova} onChange={(v) => setNova(v)} /></div>
      <div className="field"><label>Repita a nova senha</label><CampoSenha autoComplete="new-password" value={confirmar} onChange={(v) => setConfirmar(v)} /></div>
      <button className="btn" type="submit" disabled={salvando}>{salvando ? 'Salvando...' : 'Alterar senha'}</button>
      {ok && <p className="aviso-ok" style={{ marginTop: 10 }}>Senha alterada com sucesso.</p>}
      {erro && <p className="erro-form">{erro}</p>}
    </form>
  )
}
