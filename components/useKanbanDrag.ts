// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Arrastar-e-soltar feito com eventos de ponteiro (mouse e toque), sem usar
// o "drag and drop" nativo do navegador (que falha em alguns navegadores).
// Uso: onPointerDown={(e) => iniciar(e, id)} no cartão e data-col="chave" na coluna.
'use client'
import { useCallback, useRef } from 'react'

let arrastouAgora = false
/** true logo depois de um arraste (para não tratar o fim do arraste como clique) */
export function acabouDeArrastar() { return arrastouAgora }

export function useKanbanDrag(aoSoltar: (id: string, coluna: string) => void) {
  const cb = useRef(aoSoltar)
  cb.current = aoSoltar

  return useCallback((e: React.PointerEvent<HTMLElement>, id: string) => {
    if (e.button !== 0) return
    const alvo = e.target as HTMLElement
    if (alvo.closest('select,button,input,a')) return
    // no toque, só arrasta pela alça (para não bloquear a rolagem da tela)
    if (e.pointerType === 'touch' && !alvo.closest('.drag-handle')) return

    const card = e.currentTarget
    const rect = card.getBoundingClientRect()
    const dx = e.clientX - rect.left
    const dy = e.clientY - rect.top
    const x0 = e.clientX, y0 = e.clientY
    let ativo = false
    let ghost: HTMLElement | null = null

    const colunaEm = (x: number, y: number) =>
      (document.elementFromPoint(x, y) as HTMLElement | null)?.closest('[data-col]') as HTMLElement | null

    const marcar = (col: HTMLElement | null) => {
      document.querySelectorAll('[data-col]').forEach((c) => c.classList.toggle('drag-over', c === col))
    }

    const mover = (ev: PointerEvent) => {
      if (!ativo) {
        if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return
        ativo = true
        ghost = card.cloneNode(true) as HTMLElement
        Object.assign(ghost.style, {
          position: 'fixed', width: rect.width + 'px', zIndex: '1000',
          pointerEvents: 'none', opacity: '0.9', transform: 'rotate(2deg)', margin: '0',
        })
        document.body.appendChild(ghost)
        card.classList.add('arrastando')
        document.body.style.userSelect = 'none'
      }
      ghost!.style.left = ev.clientX - dx + 'px'
      ghost!.style.top = ev.clientY - dy + 'px'
      marcar(colunaEm(ev.clientX, ev.clientY))
    }

    const terminar = (ev: PointerEvent, cancelado: boolean) => {
      window.removeEventListener('pointermove', mover)
      window.removeEventListener('pointerup', soltar)
      window.removeEventListener('pointercancel', cancelar)
      if (!ativo) return
      arrastouAgora = true
      setTimeout(() => { arrastouAgora = false }, 120)
      const col = colunaEm(ev.clientX, ev.clientY)
      marcar(null)
      ghost?.remove()
      card.classList.remove('arrastando')
      document.body.style.userSelect = ''
      if (!cancelado && col?.dataset.col) cb.current(id, col.dataset.col)
    }
    const soltar = (ev: PointerEvent) => terminar(ev, false)
    const cancelar = (ev: PointerEvent) => terminar(ev, true)

    window.addEventListener('pointermove', mover)
    window.addEventListener('pointerup', soltar)
    window.addEventListener('pointercancel', cancelar)
  }, [])
}
