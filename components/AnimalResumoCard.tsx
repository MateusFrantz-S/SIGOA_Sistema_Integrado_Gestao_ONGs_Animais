// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Cartão de animal usado no Painel geral. Clicar abre o cadastro completo
// (dados + histórico médico) numa janela.
'use client'
import { useState } from 'react'
import AnimalDetalheModal from './AnimalDetalheModal'

const especieIcone: Record<string, string> = { Gato: '🐱', Cachorro: '🐶' }
const especieCor: Record<string, string> = { Gato: 'pink', Cachorro: 'cyan' }

export default function AnimalResumoCard({ animal: a, rodape }: { animal: any; rodape?: string }) {
  const [aberto, setAberto] = useState(false)
  return (
    <>
      <div
        className="animal-card clicavel" role="button" tabIndex={0}
        onClick={(e) => { if (e.currentTarget.contains(e.target as Node)) setAberto(true) }}
        onKeyDown={(e) => { if (e.key === 'Enter') setAberto(true) }}
      >
        <div className="top-row">
          <div className="avatar">{especieIcone[a.especie] || '🐾'}</div>
          <span className={`badge ${especieCor[a.especie] || 'purple'}`}>{a.especie}</span>
        </div>
        <h3>{a.nome}</h3>
        <p className="desc">{a.descricao}</p>
        <div className="badge-row">
          {a.raca && <span className="badge purple">{a.raca}</span>}
          <span className={`badge ${a.castrado ? 'green' : 'orange'}`}>{a.castrado ? 'Castrado' : 'Não castrado'}</span>
        </div>
        {rodape && <p className="desc" style={{ marginTop: 8 }}>{rodape}</p>}
      </div>
      {aberto && <AnimalDetalheModal animalId={a.id} aoFechar={() => setAberto(false)} />}
    </>
  )
}
