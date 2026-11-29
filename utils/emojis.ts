// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Emoji de cada espécie e de cada raça (guardados em opcoes_animal.emoji).
// Ordem de escolha: emoji da raça → emoji da espécie → padrão (🐱 / 🐶 / 🐾).
'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { normalizar, especieIcone } from '@/utils/animais'

type Mapa = Record<string, string>
const chave = (tipo: string, nome: string) => `${tipo}:${normalizar(nome)}`

let cache: Mapa | null = null
let carregando: Promise<void> | null = null
const ouvintes = new Set<() => void>()
const avisar = () => ouvintes.forEach((f) => f())

async function carregar() {
  if (carregando) return carregando
  carregando = (async () => {
    const { data, error } = await createClient().from('opcoes_animal').select('tipo, nome, emoji')
    const m: Mapa = {}
    if (!error) for (const x of (data ?? []) as any[]) if (x.emoji) m[chave(x.tipo, x.nome)] = x.emoji
    cache = m
    avisar()
  })()
  return carregando
}

/** Atualiza a memória local depois de salvar um emoji (as telas abertas mudam na hora). */
export function guardarEmoji(tipo: 'especie' | 'raca', nome: string, emoji: string) {
  const novo = { ...(cache ?? {}) }
  if (emoji) novo[chave(tipo, nome)] = emoji; else delete novo[chave(tipo, nome)]
  cache = novo
  avisar()
}

export function useIconeAnimal() {
  const [, setN] = useState(0)
  useEffect(() => {
    const f = () => setN((n) => n + 1)
    ouvintes.add(f)
    void carregar()
    return () => { ouvintes.delete(f) }
  }, [])
  const emojiDe = (tipo: 'especie' | 'raca', nome?: string | null): string => (nome ? cache?.[chave(tipo, nome)] ?? '' : '')
  const icone = (especie: string, raca?: string | null): string =>
    emojiDe('raca', raca) || emojiDe('especie', especie) || especieIcone[especie] || '🐾'
  return { icone, emojiDe }
}
