// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Campo de texto com sugestões: conforme a pessoa digita, aparecem os itens mais
// parecidos (começa com..., contém..., ou parecido com erro de digitação).
//  - somenteLista = false (raça, cor): pode digitar um valor novo; aparece a opção
//    "➕ Cadastrar ..." e o valor também é cadastrado ao salvar o animal.
//  - somenteLista = true (espécie): só aceita itens da lista (novas espécies entram
//    pelo botão "+ Nova espécie").
// Teclado: ↑ ↓ escolhem, Enter confirma, Esc fecha.
'use client'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { normalizar } from '@/utils/animais'

function distancia(a: string, b: string): number {
  const m = a.length, n = b.length
  if (!m) return n
  if (!n) return m
  let ant = Array.from({ length: n + 1 }, (_, j) => j)
  for (let i = 1; i <= m; i++) {
    const atual = [i]
    for (let j = 1; j <= n; j++) {
      atual[j] = Math.min(ant[j] + 1, atual[j - 1] + 1, ant[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    }
    ant = atual
  }
  return ant[n]
}

/** Nota de semelhança (menor = mais parecido). null = não combina. */
function nota(busca: string, opcao: string): number | null {
  const q = normalizar(busca), o = normalizar(opcao)
  if (!q) return 5
  if (o === q) return 0
  if (o.startsWith(q)) return 1
  if (o.split(/[\s\-/]+/).some((p) => p.startsWith(q))) return 2
  if (o.includes(q)) return 3
  const tol = q.length <= 3 ? 0 : q.length <= 6 ? 1 : 2
  if (tol > 0) {
    const d = Math.min(distancia(q, o), distancia(q, o.slice(0, q.length)), ...o.split(/[\s\-/]+/).map((p) => distancia(q, p)))
    if (d <= tol) return 4 + d / 10
  }
  return null
}

export function sugerir(busca: string, opcoes: string[], limite = 8): string[] {
  return opcoes
    .map((o) => ({ o, n: nota(busca, o) }))
    .filter((x): x is { o: string; n: number } => x.n !== null)
    .sort((a, b) => a.n - b.n || a.o.localeCompare(b.o, 'pt-BR'))
    .slice(0, limite)
    .map((x) => x.o)
}

export default function CampoAutocompletar({
  valor, aoMudar, opcoes, placeholder, somenteLista = false, nomeItem = 'item', aoCadastrar,
}: {
  valor: string; aoMudar: (v: string) => void; opcoes: string[]; placeholder?: string
  somenteLista?: boolean; nomeItem?: string; aoCadastrar?: (nome: string) => Promise<string>
}) {
  const [texto, setTexto] = useState(valor)
  const [aberto, setAberto] = useState(false)
  const [destaque, setDestaque] = useState(0)
  const caixa = useRef<HTMLDivElement>(null)
  const id = useId()

  useEffect(() => { setTexto(valor) }, [valor])

  const filtrando = somenteLista ? texto.trim() !== '' && normalizar(texto) !== normalizar(valor) : texto.trim() !== ''
  const sugestoes = useMemo(() => (filtrando ? sugerir(texto, opcoes) : opcoes.slice(0, 50)), [filtrando, texto, opcoes])
  const exato = opcoes.some((o) => normalizar(o) === normalizar(texto))
  const podeNovo = !somenteLista && texto.trim() !== '' && !exato
  const total = sugestoes.length + (podeNovo ? 1 : 0)

  useEffect(() => { setDestaque(filtrando && sugestoes.length > 0 ? 0 : -1) }, [filtrando, sugestoes.length, aberto])

  function escolher(op: string) { setTexto(op); aoMudar(op); setAberto(false) }
  async function cadastrarNovo() {
    const nome = texto.trim().replace(/\s+/g, ' ')
    const final = aoCadastrar ? await aoCadastrar(nome) : nome
    escolher(final || nome)
  }
  function confirmar(i: number) {
    if (i >= 0 && i < sugestoes.length) escolher(sugestoes[i])
    else if (podeNovo && i === sugestoes.length) void cadastrarNovo()
  }

  return (
    <div className="autocompletar" ref={caixa}
      onBlur={(e) => {
        if (caixa.current?.contains(e.relatedTarget as Node)) return
        setAberto(false)
        if (somenteLista) setTexto(valor)          // texto solto que não é da lista volta ao valor escolhido
      }}>
      <input
        role="combobox" aria-expanded={aberto} aria-controls={id} aria-autocomplete="list" autoComplete="off"
        value={texto} placeholder={placeholder}
        onFocus={() => setAberto(true)}
        onChange={(e) => { setTexto(e.target.value); setAberto(true); if (!somenteLista) aoMudar(e.target.value) }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setAberto(true); setDestaque((d) => Math.min(total - 1, d + 1)) }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setDestaque((d) => Math.max(0, d - 1)) }
          else if (e.key === 'Escape') { setAberto(false) }
          else if (e.key === 'Enter' && aberto && destaque >= 0) { e.preventDefault(); confirmar(destaque) }
        }}
      />
      {aberto && total > 0 && (
        <ul className="autocompletar-lista" id={id} role="listbox">
          {sugestoes.map((op, i) => (
            <li key={op} role="option" aria-selected={i === destaque} className={i === destaque ? 'ativo' : ''}
              onMouseDown={(e) => e.preventDefault()} onClick={() => escolher(op)} onMouseEnter={() => setDestaque(i)}>
              {op}
            </li>
          ))}
          {podeNovo && (
            <li role="option" aria-selected={destaque === sugestoes.length} className={`novo ${destaque === sugestoes.length ? 'ativo' : ''}`}
              onMouseDown={(e) => e.preventDefault()} onClick={() => void cadastrarNovo()} onMouseEnter={() => setDestaque(sugestoes.length)}>
              ➕ Cadastrar “{texto.trim()}” como {nomeItem} nov{nomeItem.endsWith('a') ? 'a' : 'o'}
            </li>
          )}
        </ul>
      )}
      {aberto && total === 0 && somenteLista && texto.trim() !== '' && (
        <ul className="autocompletar-lista"><li className="vazio">Nada encontrado. Use o botão “+ Nova {nomeItem}”.</li></ul>
      )}
    </div>
  )
}
