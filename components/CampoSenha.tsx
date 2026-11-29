// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Campo de senha com botão "Ver / Ocultar".
'use client'
import { useState } from 'react'

export default function CampoSenha({
  value, onChange, autoComplete, placeholder,
}: { value: string; onChange: (v: string) => void; autoComplete?: string; placeholder?: string }) {
  const [ver, setVer] = useState(false)
  return (
    <div className="campo-senha">
      <input
        type={ver ? 'text' : 'password'} autoComplete={autoComplete} autoCapitalize="none" spellCheck={false}
        value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
      />
      <button type="button" className="ver-senha" onClick={() => setVer((v) => !v)} aria-pressed={ver} aria-label={ver ? 'Ocultar senha' : 'Ver senha'}>
        {ver ? '🙈 Ocultar' : '👁 Ver'}
      </button>
    </div>
  )
}
