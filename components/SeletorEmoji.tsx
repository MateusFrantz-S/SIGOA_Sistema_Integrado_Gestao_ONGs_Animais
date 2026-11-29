// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Botão que abre uma grade de emojis de animais (ou campo para colar qualquer emoji).
'use client'
import { useState } from 'react'

const EMOJIS = ['🐱', '🐈', '🐈‍⬛', '🐶', '🐕', '🐩', '🦮', '🐕‍🦺', '🐰', '🐇', '🐹', '🐭', '🐀', '🐿️', '🦔', '🦊', '🐺', '🐻', '🐼',
  '🐴', '🐎', '🐷', '🐖', '🐮', '🐄', '🐑', '🐐', '🐓', '🐔', '🐤', '🦆', '🦜', '🐦', '🕊️', '🦉', '🐢', '🦎', '🐍', '🐟', '🐠', '🐸', '🦙', '🐾']

export default function SeletorEmoji({
  rotulo, atual, aoEscolher,
}: { rotulo: string; atual: string; aoEscolher: (emoji: string) => Promise<void> | void }) {
  const [aberto, setAberto] = useState(false)
  const [outro, setOutro] = useState('')
  const [salvando, setSalvando] = useState(false)

  async function escolher(e: string) {
    setSalvando(true)
    await aoEscolher(e)
    setSalvando(false)
    setAberto(false)
    setOutro('')
  }

  return (
    <div style={{ marginTop: 8 }}>
      <button type="button" className="btn ghost small" onClick={() => setAberto((a) => !a)} aria-expanded={aberto}>
        {atual ? `${atual} Trocar emoji` : '🙂 Adicionar emoji'} — {rotulo}
      </button>
      {aberto && (
        <div className="emoji-painel">
          <div className="emoji-grade">
            {EMOJIS.map((e) => (
              <button key={e} type="button" disabled={salvando} className={e === atual ? 'ativo' : ''} onClick={() => void escolher(e)} aria-label={`Usar ${e}`}>{e}</button>
            ))}
          </div>
          <div className="nova-opcao">
            <input placeholder="Ou cole outro emoji aqui" value={outro} maxLength={12} onChange={(e) => setOutro(e.target.value)} />
            <button type="button" className="btn small" disabled={salvando || !outro.trim()} onClick={() => void escolher(outro.trim())}>Usar</button>
            {atual && <button type="button" className="btn ghost small" disabled={salvando} onClick={() => void escolher('')}>Remover emoji</button>}
            <button type="button" className="btn ghost small" onClick={() => setAberto(false)}>Fechar</button>
          </div>
        </div>
      )}
    </div>
  )
}
