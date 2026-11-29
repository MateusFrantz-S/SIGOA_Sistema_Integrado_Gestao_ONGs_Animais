// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Tela de Cadastro de animal: botão "Cadastrar animal" (abre o formulário numa
// janela), pesquisa, filtros e cartões em páginas (cerca de 9 por página,
// ajustado ao tamanho da tela).
'use client'
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import AnimalCard from './AnimalCard'
import NovoAnimalForm, { StatusOpcao, Tipo } from './NovoAnimalForm'
import FiltrosAnimalBar from './FiltrosAnimalBar'
import Paginacao from './Paginacao'
import { useTamanhoPaginaAnimais } from './useTamanhoPagina'
import { FILTROS_VAZIOS, FiltrosAnimal, passaFiltro } from '@/utils/animais'

export default function AnimaisLista({
  animais, historicoPorAnimal, tipos, statusOpcoes, etapaPorAnimal, adotantePorAnimal, capaPorAnimal,
}: {
  animais: any[]; historicoPorAnimal: Record<string, any[]>; tipos: Tipo[]; statusOpcoes: StatusOpcao[]
  etapaPorAnimal: Record<string, string>; adotantePorAnimal: Record<string, string>; capaPorAnimal: Record<string, string>
}) {
  const [filtros, setFiltros] = useState<FiltrosAnimal>(FILTROS_VAZIOS)
  const [pagina, setPagina] = useState(1)
  const [cadastrando, setCadastrando] = useState(false)
  const grade = useRef<HTMLDivElement>(null)
  const porPagina = useTamanhoPaginaAnimais(grade)

  const filtrados = useMemo(() => animais.filter((a) => passaFiltro(a, filtros, etapaPorAnimal[a.id])), [animais, filtros, etapaPorAnimal])
  const paginas = Math.max(1, Math.ceil(filtrados.length / porPagina))
  const paginaAtual = Math.min(pagina, paginas)
  useEffect(() => { setPagina(1) }, [filtros])
  const visiveis = filtrados.slice((paginaAtual - 1) * porPagina, paginaAtual * porPagina)

  return (
    <>
      <div className="page-header com-acao">
        <div>
          <h1>Cadastro de animal</h1>
          <p>Animais resgatados e seus dados</p>
        </div>
        <button className="btn" onClick={() => setCadastrando(true)}>+ Cadastrar animal</button>
      </div>

      <FiltrosAnimalBar animais={animais} filtros={filtros} aoMudar={setFiltros} mostrarStatus />

      <div className="animal-grid" ref={grade}>
        {visiveis.map((a) => (
          <AnimalCard
            key={a.id} animal={a} historico={historicoPorAnimal[a.id] ?? []} tipos={tipos} statusOpcoes={statusOpcoes}
            etapa={etapaPorAnimal[a.id]} adotante={adotantePorAnimal[a.id]} capa={capaPorAnimal[a.id] ?? null}
          />
        ))}
      </div>
      {filtrados.length === 0 && <p style={{ marginTop: 8 }}>{animais.length === 0 ? 'Nenhum animal cadastrado ainda. Use o botão "Cadastrar animal".' : 'Nenhum animal encontrado com esses filtros.'}</p>}
      <Paginacao pagina={paginaAtual} total={filtrados.length} porPagina={porPagina} aoMudar={setPagina} />

      {cadastrando && createPortal(
        <div className="modal-fundo aberto" onClick={(e) => { if (e.target === e.currentTarget) setCadastrando(false) }}>
          <div className="modal largo">
            <div className="modal-header">
              <h2>Cadastrar animal</h2>
              <button className="modal-fechar" onClick={() => setCadastrando(false)}>✕</button>
            </div>
            <NovoAnimalForm tipos={tipos} statusOpcoes={statusOpcoes} aoConcluir={() => setCadastrando(false)} />
          </div>
        </div>,
        document.body
      )}
    </>
  )
}
