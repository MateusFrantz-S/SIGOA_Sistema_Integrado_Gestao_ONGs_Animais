// Local no projeto: components/useOpcoesAnimal.ts (arquivo novo)
// Listas de espécie, raça e cor: vêm da tabela opcoes_animal + o que já existe nos
// animais cadastrados. Se a tabela ainda não existe (SQL da V9 não rodado), continua
// funcionando só com o que já está nos animais.
'use client'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { normalizar } from '@/utils/animais'

export type TipoOpcao = 'especie' | 'raca' | 'cor'
type Listas = Record<TipoOpcao, string[]>

const PADRAO: Listas = { especie: ['Gato', 'Cachorro'], raca: [], cor: [] }
const ordenar = (l: string[]) => [...l].sort((a, b) => a.localeCompare(b, 'pt-BR'))

function juntar(...fontes: (string | null | undefined)[][]): string[] {
  const mapa = new Map<string, string>()
  for (const f of fontes) for (const x of f) {
    const nome = (x ?? '').trim()
    if (nome && !mapa.has(normalizar(nome))) mapa.set(normalizar(nome), nome)
  }
  return ordenar(Array.from(mapa.values()))
}

export function useOpcoesAnimal() {
  const supabase = useMemo(() => createClient(), [])
  const [listas, setListas] = useState<Listas>(PADRAO)

  useEffect(() => {
    let ativo = true
    ;(async () => {
      const [op, an] = await Promise.all([
        supabase.from('opcoes_animal').select('tipo, nome'),
        supabase.from('animais').select('especie, raca, cor'),
      ])
      if (!ativo) return
      const o = ((op.error ? [] : op.data) ?? []) as { tipo: TipoOpcao; nome: string }[]
      const a = ((an.error ? [] : an.data) ?? []) as { especie: string; raca: string | null; cor: string | null }[]
      setListas({
        especie: juntar(PADRAO.especie, o.filter((x) => x.tipo === 'especie').map((x) => x.nome), a.map((x) => x.especie)),
        raca: juntar(o.filter((x) => x.tipo === 'raca').map((x) => x.nome), a.map((x) => x.raca)),
        cor: juntar(o.filter((x) => x.tipo === 'cor').map((x) => x.nome), a.map((x) => x.cor)),
      })
    })()
    return () => { ativo = false }
  }, [supabase])

  /** Cadastra um item novo (se ainda não existir) e devolve o nome como ficou na lista. */
  const cadastrar = useCallback(async (tipo: TipoOpcao, nomeDigitado: string): Promise<string> => {
    const nome = nomeDigitado.trim().replace(/\s+/g, ' ')
    if (!nome) return ''
    const existente = listas[tipo].find((x) => normalizar(x) === normalizar(nome))
    if (existente) return existente
    await supabase.from('opcoes_animal').insert({ tipo, nome }) // se falhar (tabela ausente / repetido), segue com o nome mesmo assim
    setListas((l) => ({ ...l, [tipo]: juntar(l[tipo], [nome]) }))
    return nome
  }, [supabase, listas])

  return { listas, cadastrar }
}
