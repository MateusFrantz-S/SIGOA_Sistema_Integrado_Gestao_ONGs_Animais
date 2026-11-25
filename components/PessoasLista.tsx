// Local no projeto: components/PessoasLista.tsx (arquivo novo)
// Tela de Pessoas: botão "Cadastrar pessoa" (abre o formulário numa janela),
// pesquisa, filtros (cargo, adotante, fornecedor, com/sem animal adotado) e
// tabela em páginas (quantidade ajustada ao tamanho da tela).
'use client'
import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import NovaPessoaForm from './NovaPessoaForm'
import EditarPessoaButton from './EditarPessoaButton'
import Paginacao from './Paginacao'
import { useTamanhoPaginaTabela } from './useTamanhoPagina'
import { normalizar } from '@/utils/animais'

const corCargo: Record<string, string> = { Adotante: 'pink', Fornecedor: 'orange' }
type Cargo = { id: string; nome: string }

export default function PessoasLista({ pessoas, cargos, adotadosPorPessoa }: { pessoas: any[]; cargos: Cargo[]; adotadosPorPessoa: Record<string, number> }) {
  const [busca, setBusca] = useState('')
  const [cargo, setCargo] = useState('')
  const [adotou, setAdotou] = useState('')
  const [pagina, setPagina] = useState(1)
  const [cadastrando, setCadastrando] = useState(false)
  const porPagina = useTamanhoPaginaTabela()

  const filtradas = useMemo(() => pessoas.filter((p) => {
    const nomesCargos = ((p.cargos as string) || '').split(', ').filter(Boolean)
    if (busca) {
      const alvo = normalizar([p.nome, p.telefone, p.email, p.endereco].join(' '))
      if (!normalizar(busca).split(/\s+/).every((t) => alvo.includes(t))) return false
    }
    if (cargo === '__sem') { if (nomesCargos.length > 0) return false }
    else if (cargo && !nomesCargos.includes(cargo)) return false
    const qtd = adotadosPorPessoa[p.id] ?? 0
    if (adotou === 'sim' && qtd === 0) return false
    if (adotou === 'nao' && qtd > 0) return false
    return true
  }), [pessoas, busca, cargo, adotou, adotadosPorPessoa])

  useEffect(() => { setPagina(1) }, [busca, cargo, adotou])
  const paginas = Math.max(1, Math.ceil(filtradas.length / porPagina))
  const paginaAtual = Math.min(pagina, paginas)
  const visiveis = filtradas.slice((paginaAtual - 1) * porPagina, paginaAtual * porPagina)
  const ativo = busca || cargo || adotou

  return (
    <>
      <div className="page-header com-acao">
        <div>
          <h1>Pessoas</h1>
          <p>Cadastro único — um ou mais cargos para cada pessoa</p>
        </div>
        <button className="btn" onClick={() => setCadastrando(true)}>+ Cadastrar pessoa</button>
      </div>

      <div className="barra-filtros">
        <input className="busca" type="search" placeholder="🔍 Pesquisar por nome, telefone, e-mail..." value={busca} onChange={(e) => setBusca(e.target.value)} />
        <select value={cargo} onChange={(e) => setCargo(e.target.value)} aria-label="Cargo">
          <option value="">Cargo: todos</option>
          {cargos.map((c) => <option key={c.id} value={c.nome}>{c.nome}</option>)}
          <option value="__sem">Sem cargo</option>
        </select>
        <select value={adotou} onChange={(e) => setAdotou(e.target.value)} aria-label="Animal adotado">
          <option value="">Animal adotado: todos</option>
          <option value="sim">Tem animal adotado</option>
          <option value="nao">Não tem animal adotado</option>
        </select>
        {ativo && <button type="button" className="btn ghost small" onClick={() => { setBusca(''); setCargo(''); setAdotou('') }}>Limpar filtros</button>}
      </div>

      <div className="tabela-wrap">
        <table>
          <thead><tr><th>Nome</th><th>Cargos</th><th>Contato</th><th>Adotados</th><th></th></tr></thead>
          <tbody>
            {visiveis.map((p) => {
              const nomesCargos = ((p.cargos as string) || '').split(', ').filter(Boolean)
              return (
                <tr key={p.id}>
                  <td>{p.nome}</td>
                  <td>
                    {nomesCargos.length > 0
                      ? nomesCargos.map((c) => <span key={c} className={`badge ${corCargo[c] || 'purple'}`} style={{ marginRight: 6 }}>{c}</span>)
                      : <span className="badge purple">Sem cargo</span>}
                  </td>
                  <td>{p.telefone || '—'}</td>
                  <td>{adotadosPorPessoa[p.id] ?? 0}</td>
                  <td>
                    <EditarPessoaButton
                      cargos={cargos}
                      pessoa={{
                        id: p.id, nome: p.nome, telefone: p.telefone, email: p.email, endereco: p.endereco,
                        cargoIds: cargos.filter((c) => nomesCargos.includes(c.nome)).map((c) => c.id),
                      }}
                    />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {filtradas.length === 0 && <p style={{ marginTop: 8 }}>{pessoas.length === 0 ? 'Nenhuma pessoa cadastrada ainda. Use o botão "Cadastrar pessoa".' : 'Nenhuma pessoa encontrada com esses filtros.'}</p>}
      <Paginacao pagina={paginaAtual} total={filtradas.length} porPagina={porPagina} aoMudar={setPagina} />

      {cadastrando && createPortal(
        <div className="modal-fundo aberto" onClick={(e) => { if (e.target === e.currentTarget) setCadastrando(false) }}>
          <div className="modal largo">
            <div className="modal-header">
              <h2>Cadastrar pessoa</h2>
              <button className="modal-fechar" onClick={() => setCadastrando(false)}>✕</button>
            </div>
            <NovaPessoaForm cargos={cargos} aoConcluir={() => setCadastrando(false)} />
          </div>
        </div>,
        document.body
      )}
    </>
  )
}
