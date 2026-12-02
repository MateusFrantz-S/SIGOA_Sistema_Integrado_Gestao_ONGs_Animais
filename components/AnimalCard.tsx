// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Cartão do animal na tela de Cadastro. Clicar no cartão abre uma janela só
// para VER os dados e o histórico médico (sem editar). O botão "Editar"
// continua dentro do cartão e dentro da janela de detalhes.
'use client'
import { useState } from 'react'
import { createPortal } from 'react-dom'
import EditarAnimalButton from './EditarAnimalButton'
import { GaleriaFotos } from './FotosAnimal'
import { tiposRegistro, RegistroMedico } from './HistoricoMedico'
import type { StatusOpcao, Tipo } from './NovoAnimalForm'
import AvatarAnimal from './AvatarAnimal'
import { ETAPA_STATUS, especieCor } from '@/utils/animais'
import { useIconeAnimal } from '@/utils/emojis'

const br = (iso?: string | null) => (iso ? new Date(iso + 'T00:00:00').toLocaleDateString('pt-BR') : '—')

export default function AnimalCard({
  animal: a, historico, tipos, statusOpcoes, etapa, capa, adotante,
}: { animal: any; historico: RegistroMedico[]; tipos: Tipo[]; statusOpcoes: StatusOpcao[]; etapa?: string; capa?: string | null; adotante?: string }) {
  const [aberto, setAberto] = useState(false)
  const { icone } = useIconeAnimal()
  const status = etapa ? ETAPA_STATUS[etapa] : undefined

  const condicoes = (a.animal_condicoes ?? []).map((c: any) => ({
    key: c.id, id: c.id, tipo_condicao_id: c.tipo_condicao_id, status_id: c.status_id ?? '', observacoes: c.observacoes ?? '',
  }))
  const botaoEditar = (
    <EditarAnimalButton
      animal={{
        id: a.id, nome: a.nome, especie: a.especie, raca: a.raca, cor: a.cor, sexo: a.sexo,
        data_nascimento_estimada: a.data_nascimento_estimada, data_resgate: a.data_resgate,
        local_resgate: a.local_resgate, descricao: a.descricao, castrado: a.castrado,
        data_castracao_prevista: a.data_castracao_prevista, data_castracao_realizada: a.data_castracao_realizada,
      }}
      condicoes={condicoes} tipos={tipos} statusOpcoes={statusOpcoes} historico={historico} adotante={adotante}
    />
  )

  return (
    <>
      <div
        className="animal-card clicavel" role="button" tabIndex={0}
        onClick={(e) => {
          // ignora cliques vindos de botões e de janelas (portal) dentro do cartão
          if (!e.currentTarget.contains(e.target as Node)) return
          if ((e.target as HTMLElement).closest('button')) return
          setAberto(true)
        }}
        onKeyDown={(e) => { if (e.key === 'Enter' && e.target === e.currentTarget) setAberto(true) }}
      >
        {status && <div className={`status-faixa ${status.cor}`}>{status.texto}</div>}
        <div className="top-row">
          <AvatarAnimal especie={a.especie} raca={a.raca} foto={capa} />
          <span className={`badge ${especieCor[a.especie] || 'purple'}`}>{a.especie}</span>
        </div>
        <h3>{a.nome}</h3>
        <p className="desc">{a.descricao}</p>
        {adotante && <p className="desc">🏠 {adotante}</p>}
        <div className="badge-row">
          {a.sexo && <span className="badge purple">{a.sexo === 'Macho' ? '♂ Macho' : '♀ Fêmea'}</span>}
          {a.raca && <span className="badge purple">{a.raca}</span>}
          <span className={`badge ${a.castrado ? 'green' : 'orange'}`}>{a.castrado ? 'Castrado' : 'Não castrado'}</span>
          {!a.castrado && a.data_castracao_prevista && <span className="badge yellow">Castrar até {br(a.data_castracao_prevista)}</span>}
          {historico.length > 0 && <span className="badge purple">🩺 {historico.length} registro(s) médico(s)</span>}
          {a.animal_condicoes?.map((c: any) => (
            <span key={c.id} className="badge red">
              {c.tipos_condicao?.nome}{c.opcoes_status_condicao ? `: ${c.opcoes_status_condicao.nome}` : ''}
            </span>
          ))}
        </div>
        {botaoEditar}
      </div>

      {aberto && createPortal(
        <div className="modal-fundo aberto" onClick={(e) => { if (e.target === e.currentTarget) setAberto(false) }}>
          <div className="modal largo">
            <div className="modal-header">
              <h2>{icone(a.especie, a.raca)} {a.nome}{status && <span className={`badge ${status.cor}`} style={{ marginLeft: 10, verticalAlign: 'middle' }}>{status.texto}</span>}</h2>
              <button className="modal-fechar" onClick={() => setAberto(false)}>✕</button>
            </div>

            {adotante && <div className="info-adotante" style={{ marginBottom: 14 }}>🏠 {adotante}</div>}

            <div className="detalhe-grid">
              <div><span>Espécie</span>{a.especie}</div>
              <div><span>Raça</span>{a.raca || '—'}</div>
              <div><span>Cor</span>{a.cor || '—'}</div>
              <div><span>Nascimento (estimado)</span>{br(a.data_nascimento_estimada)}</div>
              <div><span>Data do resgate</span>{br(a.data_resgate)}</div>
              <div><span>Local do resgate</span>{a.local_resgate || '—'}</div>
              <div><span>Castração</span>
                {a.castrado ? `Castrado${a.data_castracao_realizada ? ' em ' + br(a.data_castracao_realizada) : ''}` : `Não castrado — prevista para ${br(a.data_castracao_prevista)}`}
              </div>
            </div>
            {a.descricao && <p style={{ margin: '4px 0 16px' }}>{a.descricao}</p>}

            <div className="section-title" style={{ marginTop: 8 }}>Doenças / deficiências</div>
            {a.animal_condicoes?.length ? (
              <div className="badge-row" style={{ marginTop: 0, marginBottom: 16 }}>
                {a.animal_condicoes.map((c: any) => (
                  <span key={c.id} className="badge red">
                    {c.tipos_condicao?.nome}{c.opcoes_status_condicao ? `: ${c.opcoes_status_condicao.nome}` : ''}{c.observacoes ? ` — ${c.observacoes}` : ''}
                  </span>
                ))}
              </div>
            ) : <p style={{ marginBottom: 16 }}>Nenhuma registrada.</p>}

            <div className="section-title">Fotos</div>
            <GaleriaFotos animalId={a.id} />

            <div className="section-title">Histórico médico</div>
            {historico.length === 0 && <p style={{ marginBottom: 16 }}>Nenhum registro médico.</p>}
            {historico.map((h) => (
              <div className="historico-linha" key={h.id}>
                <div>
                  <span className="badge purple" style={{ marginRight: 8 }}>{tiposRegistro[h.tipo] ?? h.tipo}</span>
                  <strong>{br(h.data_registro)}</strong>
                  {h.veterinario && <span style={{ color: 'var(--text-muted)' }}> · {h.veterinario}</span>}
                </div>
                <div style={{ marginTop: 6, color: 'var(--text-muted)', whiteSpace: 'pre-wrap' }}>{h.descricao}</div>
              </div>
            ))}

            <div style={{ marginTop: 18 }}>{botaoEditar}</div>
          </div>
        </div>,
        document.body
      )}
    </>
  )
}
