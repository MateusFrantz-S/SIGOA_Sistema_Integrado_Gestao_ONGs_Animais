// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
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
import VinculoAdocaoModal, { VinculoInfo } from './VinculoAdocaoModal'
import { normalizar } from '@/utils/animais'

const corCargo: Record<string, string> = { Adotante: 'pink', Fornecedor: 'orange' }
type Cargo = { id: string; nome: string }
type AnimalDaPessoa = { nome: string; especie: string; etapa: string; animalId: string; adocaoId: string; dataAdocao: string | null }
const ROTULO_ETAPA: Record<string, { texto: string; cor: string }> = {
  adotado: { texto: 'Adotado', cor: 'cyan' },
  em_processo_adocao: { texto: 'Em processo de adoção', cor: 'yellow' },
  em_tratamento_clinico: { texto: 'Em tratamento clínico', cor: 'orange' },
  aguardando_adocao: { texto: 'Aguardando adoção', cor: 'purple' },
}
const adotados = (l?: AnimalDaPessoa[]) => (l ?? []).filter((x) => x.etapa === 'adotado')

export default function PessoasLista({ pessoas, cargos, animaisPorPessoa }: { pessoas: any[]; cargos: Cargo[]; animaisPorPessoa: Record<string, AnimalDaPessoa[]> }) {
  const [busca, setBusca] = useState('')
  const [cargo, setCargo] = useState('')
  const [adotou, setAdotou] = useState('')
  const [pagina, setPagina] = useState(1)
  const [cadastrando, setCadastrando] = useState(false)
  const [detalheId, setDetalheId] = useState<string | null>(null)
  const [abertos, setAbertos] = useState<Record<string, boolean>>({})
  const [vinculo, setVinculo] = useState<VinculoInfo | null>(null)
  const porPagina = useTamanhoPaginaTabela()

  const filtradas = useMemo(() => pessoas.filter((p) => {
    const nomesCargos = ((p.cargos as string) || '').split(', ').filter(Boolean)
    if (busca) {
      const alvo = normalizar([p.nome, p.telefone, p.email, p.endereco, ...(animaisPorPessoa[p.id] ?? []).map((x) => x.nome)].join(' '))
      if (!normalizar(busca).split(/\s+/).every((t) => alvo.includes(t))) return false
    }
    if (cargo === '__sem') { if (nomesCargos.length > 0) return false }
    else if (cargo && !nomesCargos.includes(cargo)) return false
    const qtd = adotados(animaisPorPessoa[p.id]).length
    if (adotou === 'sim' && qtd === 0) return false
    if (adotou === 'nao' && qtd > 0) return false
    return true
  }), [pessoas, busca, cargo, adotou, animaisPorPessoa])

  useEffect(() => { setPagina(1) }, [busca, cargo, adotou])
  const paginas = Math.max(1, Math.ceil(filtradas.length / porPagina))
  const paginaAtual = Math.min(pagina, paginas)
  const visiveis = filtradas.slice((paginaAtual - 1) * porPagina, paginaAtual * porPagina)
  const ativo = busca || cargo || adotou
  const detalhePessoa = detalheId ? pessoas.find((p) => p.id === detalheId) : null
  const detalheCargos = detalhePessoa ? ((detalhePessoa.cargos as string) || '').split(', ').filter(Boolean) : []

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

      <div className="tabela-wrap tabela-clicavel">
        <table>
          <thead><tr><th>Nome</th><th>Cargos</th><th>Contato</th><th>Animais adotados</th><th></th></tr></thead>
          <tbody>
            {visiveis.map((p) => {
              const nomesCargos = ((p.cargos as string) || '').split(', ').filter(Boolean)
              return (
                <tr
                  key={p.id} tabIndex={0} title="Clique para ver o cadastro"
                  onClick={(e) => {
                    if (!e.currentTarget.contains(e.target as Node)) return   // clique vindo de janela (portal)
                    if ((e.target as HTMLElement).closest('button')) return
                    setDetalheId(p.id)
                  }}
                  onKeyDown={(e) => { if (e.key === 'Enter' && e.target === e.currentTarget) setDetalheId(p.id) }}
                >
                  <td>{p.nome}</td>
                  <td>
                    {nomesCargos.length > 0
                      ? nomesCargos.map((c) => <span key={c} className={`badge ${corCargo[c] || 'purple'}`} style={{ marginRight: 6 }}>{c}</span>)
                      : <span className="badge purple">Sem cargo</span>}
                  </td>
                  <td>{p.telefone || '—'}</td>
                  <td>
                    {(animaisPorPessoa[p.id] ?? []).length > 0 ? (
                      <>
                        <button type="button" className="btn ghost small" aria-expanded={!!abertos[p.id]}
                          onClick={() => setAbertos((a) => ({ ...a, [p.id]: !a[p.id] }))}>
                          {abertos[p.id] ? '🙈 Ocultar animais' : `🐾 Ver animais (${(animaisPorPessoa[p.id] ?? []).length})`}
                        </button>
                        {abertos[p.id] && (
                          <div className="badge-row" style={{ marginTop: 8 }}>
                            {(animaisPorPessoa[p.id] ?? []).map((x, i) => (
                              <span key={i} className={`badge ${x.etapa === 'adotado' ? 'cyan' : 'yellow'}`} title={ROTULO_ETAPA[x.etapa]?.texto}>
                                🐾 {x.nome}{x.etapa !== 'adotado' ? ' (em processo)' : ''}
                              </span>
                            ))}
                          </div>
                        )}
                      </>
                    ) : '—'}
                  </td>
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

      {vinculo && <VinculoAdocaoModal vinculo={vinculo} aoFechar={() => setVinculo(null)} />}

      {detalhePessoa && createPortal(
        <div className="modal-fundo aberto" onClick={(e) => { if (e.target === e.currentTarget) setDetalheId(null) }}>
          <div className="modal largo">
            <div className="modal-header">
              <h2>👤 {detalhePessoa.nome}</h2>
              <button className="modal-fechar" onClick={() => setDetalheId(null)}>✕</button>
            </div>

            <div className="badge-row" style={{ marginTop: 0, marginBottom: 14 }}>
              {detalheCargos.length > 0
                ? detalheCargos.map((c) => <span key={c} className={`badge ${corCargo[c] || 'purple'}`}>{c}</span>)
                : <span className="badge purple">Sem cargo</span>}
            </div>

            <div className="detalhe-grid">
              <div><span>Telefone</span>{detalhePessoa.telefone || '—'}</div>
              <div><span>E-mail</span>{detalhePessoa.email || '—'}</div>
              <div><span>Endereço</span>{detalhePessoa.endereco || '—'}</div>
            </div>

            <div className="section-title" style={{ marginTop: 12 }}>Animais</div>
            {(animaisPorPessoa[detalhePessoa.id] ?? []).length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                {(animaisPorPessoa[detalhePessoa.id] ?? []).map((x) => (
                  <div key={x.adocaoId} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                    <span className={`badge ${ROTULO_ETAPA[x.etapa]?.cor || 'purple'}`}>🐾 {x.nome} — {ROTULO_ETAPA[x.etapa]?.texto || x.etapa}</span>
                    <button type="button" className="btn ghost small"
                      onClick={() => setVinculo({ adocaoId: x.adocaoId, animalId: x.animalId, animalNome: x.nome, pessoaId: detalhePessoa.id, pessoaNome: detalhePessoa.nome, etapa: x.etapa, dataAdocao: x.dataAdocao })}>
                      ✏️ Editar / remover vínculo
                    </button>
                  </div>
                ))}
              </div>
            ) : <p style={{ marginBottom: 16 }}>Nenhum animal vinculado a esta pessoa.</p>}

            <EditarPessoaButton
              cargos={cargos}
              pessoa={{
                id: detalhePessoa.id, nome: detalhePessoa.nome, telefone: detalhePessoa.telefone, email: detalhePessoa.email, endereco: detalhePessoa.endereco,
                cargoIds: cargos.filter((c) => detalheCargos.includes(c.nome)).map((c) => c.id),
              }}
            />
          </div>
        </div>,
        document.body
      )}
    </>
  )
}
