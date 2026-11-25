// Local no projeto: components/useTamanhoPagina.ts (arquivo novo)
// Quantos itens cabem por página, conforme o aparelho (tela).
'use client'
import { useEffect, useState, RefObject } from 'react'

/** Cartões de animais: cerca de 9 por página, arredondando para linhas completas da grade. */
export function useTamanhoPaginaAnimais(ref: RefObject<HTMLElement | null>, minCartao = 220, espaco = 14, alvo = 9): number {
  const [tamanho, setTamanho] = useState(alvo)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const calcular = () => {
      const colunas = Math.max(1, Math.floor((el.clientWidth + espaco) / (minCartao + espaco)))
      setTamanho(colunas * Math.ceil(alvo / colunas))
    }
    calcular()
    const obs = new ResizeObserver(calcular)
    obs.observe(el)
    return () => obs.disconnect()
  }, [ref, minCartao, espaco, alvo])
  return tamanho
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
