// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Quantos itens cabem por página, conforme o aparelho (tela).
'use client'
import { useEffect, useState, RefObject } from 'react'

/** Cartões de animais: 8 por página (os mais recentes primeiro; os mais antigos vão para as próximas páginas). */
export const ANIMAIS_POR_PAGINA = 8
export function useTamanhoPaginaAnimais(_ref?: RefObject<HTMLElement | null>): number {
  return ANIMAIS_POR_PAGINA
}

/** Linhas de tabela: menos no celular, mais no computador. */
export function useTamanhoPaginaTabela(): number {
  const [tamanho, setTamanho] = useState(10)
  useEffect(() => {
    const calcular = () => {
      const l = window.innerWidth
      setTamanho(l < 640 ? 6 : l < 1024 ? 8 : 10)
    }
    calcular()
    window.addEventListener('resize', calcular)
    return () => window.removeEventListener('resize', calcular)
  }, [])
  return tamanho
}
