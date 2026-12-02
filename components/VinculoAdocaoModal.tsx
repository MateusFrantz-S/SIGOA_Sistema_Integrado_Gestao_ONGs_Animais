// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Janela para EDITAR ou REMOVER o vínculo entre um animal e o adotante.
//  • Editar: trocar a pessoa (ex.: cadastrou o adotante errado) e, se o animal
//    já foi adotado, corrigir a data da adoção.
//  • Remover (devolução): o animal volta a ficar sem adotante — em "Aguardando
//    adoção", ou em "Em tratamento clínico" se ainda houver tratamento aberto.
//    Os lembretes de castração pendentes são apagados e os avisos por e-mail
//    são "zerados", para que um novo adotante receba os avisos corretamente.
// É aberta no cadastro do animal e no cadastro da pessoa.
'use client'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { hojeISO, minimoISO } from '@/utils/datas'

export type VinculoInfo = {
  adocaoId: string
  animalId: string
  animalNome: string
  pessoaId: string | null
  pessoaNome: string
  etapa: string
  dataAdocao?: string | null
}

export default function VinculoAdocaoModal({
  vinculo, aoFechar, aoConcluir,
}: { vinculo: VinculoInfo; aoFechar: () => void; aoConcluir?: () => void }) {
  const router = useRouter()
  const supabase = createClient()
  const [adotantes, setAdotantes] = useState<{ id: string; nome: string }[]>([])
  const [pessoaId, setPessoaId] = useState(vinculo.pessoaId ?? '')
  const [dataAdocao, setDataAdocao] = useState(vinculo.dataAdocao ?? '')
  const [confirmando, setConfirmando] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const adotado = vinculo.etapa === 'adotado'

  useEffect(() => {
    let ativo = true
    ;(async () => {
      const { data } = await supabase.from('vw_pessoas_com_cargos').select('id, nome, cargos').order('nome')
      if (!ativo) return
      setAdotantes(((data ?? []) as any[]).filter((p) => (p.cargos as string)?.includes('Adotante') || p.id === vinculo.pessoaId))
    })()
    return () => { ativo = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function terminar() {
    router.refresh()
    aoConcluir?.()
    aoFechar()
  }

  async function salvarEdicao() {
    if (!pessoaId) { setErro('Escolha o adotante.'); return }
    if (adotado && dataAdocao && (dataAdocao > hojeISO() || dataAdocao < minimoISO())) {
      setErro('A data da adoção não pode ser no futuro nem anterior a 30 anos.'); return
    }
    const trocou = pessoaId !== vinculo.pessoaId
    const mudouData = adotado && (dataAdocao || null) !== (vinculo.dataAdocao ?? null)
    if (!trocou && !mudouData) { aoFechar(); return }

    setSalvando(true); setErro(null)
    const campos: Record<string, any> = { pessoa_id: pessoaId }
    if (adotado) campos.data_adocao = dataAdocao || null
    const { data, error } = await supabase.from('adocoes').update(campos).eq('id', vinculo.adocaoId).select('id')
    if (error) { setSalvando(false); setErro(error.message); return }
    if (!data || data.length === 0) {
      setSalvando(false); setErro('O banco não gravou a alteração (falta permissão de UPDATE em adocoes). Rode o arquivo 08-seguranca-login.sql.'); return
    }
    if (trocou) {
      // o lembrete pendente passa para o novo adotante e os avisos por e-mail recomeçam para ele
      await supabase.from('lembretes_castracao').update({ pessoa_id: pessoaId }).eq('animal_id', vinculo.animalId).eq('status', 'pendente')
      if (adotado) await supabase.from('castracao_avisos').delete().eq('animal_id', vinculo.animalId)
    }
    setSalvando(false)
    terminar()
  }

  async function removerVinculo() {
    setSalvando(true); setErro(null)

    // tratamento ainda aberto? então o animal volta ao Controle clínico
    const { count, error: e1 } = await supabase.from('tratamentos')
      .select('id', { count: 'exact', head: true }).eq('animal_id', vinculo.animalId).neq('etapa', 'concluido')
    if (e1) { setSalvando(false); setErro(e1.message); return }
    const novaEtapa = (count ?? 0) > 0 ? 'em_tratamento_clinico' : 'aguardando_adocao'

    // o banco só aceita UM cartão "não adotado" por animal
    const { data: outras, error: e2 } = await supabase.from('adocoes')
      .select('id').eq('animal_id', vinculo.animalId).neq('etapa', 'adotado').neq('id', vinculo.adocaoId)
    if (e2) { setSalvando(false); setErro(e2.message); return }

    if (adotado && (outras?.length ?? 0) > 0) {
      // já existe outro cartão ativo para este animal: só apaga o registro desta adoção
      const { error } = await supabase.from('adocoes').delete().eq('id', vinculo.adocaoId)
      if (error) { setSalvando(false); setErro(error.message); return }
    } else {
      const { data, error } = await supabase.from('adocoes')
        .update({ pessoa_id: null, etapa: novaEtapa, data_adocao: null }).eq('id', vinculo.adocaoId).select('id')
      if (error) { setSalvando(false); setErro(error.message); return }
      if (!data || data.length === 0) {
        setSalvando(false); setErro('O banco não gravou a alteração (falta permissão de UPDATE em adocoes). Rode o arquivo 08-seguranca-login.sql.'); return
      }
    }

    await supabase.from('lembretes_castracao').delete().eq('animal_id', vinculo.animalId).eq('status', 'pendente')
    await supabase.from('castracao_avisos').delete().eq('animal_id', vinculo.animalId)
    setSalvando(false)
    terminar()
  }

  return createPortal(
    <div className="modal-fundo aberto" onClick={(e) => { if (e.target === e.currentTarget && !salvando) aoFechar() }}>
      <div className="modal">
        <div className="modal-header">
          <h2>Vínculo com o adotante</h2>
          <button className="modal-fechar" onClick={aoFechar} disabled={salvando}>✕</button>
        </div>
        <p style={{ marginBottom: 14, fontSize: 13 }}>
          Animal: <strong>{vinculo.animalNome}</strong><br />
          Adotante atual: <strong>{vinculo.pessoaNome}</strong>
        </p>

        {!confirmando ? (
          <>
            <div className="field full">
              <label>Trocar o adotante</label>
              <select value={pessoaId} onChange={(e) => setPessoaId(e.target.value)}>
                {adotantes.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
              </select>
            </div>
            {adotado && (
              <div className="field full" style={{ marginTop: 10 }}>
                <label>Data da adoção</label>
                <input type="date" min={minimoISO()} max={hojeISO()} value={dataAdocao} onChange={(e) => setDataAdocao(e.target.value)} />
              </div>
            )}
            <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
              <button className="btn" onClick={salvarEdicao} disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar alterações'}</button>
              <button className="btn ghost" onClick={aoFechar} disabled={salvando}>Cancelar</button>
            </div>
            <hr style={{ margin: '18px 0 12px', border: 0, borderTop: '1px solid var(--border, rgba(255,255,255,.12))' }} />
            <p style={{ fontSize: 12.5, marginBottom: 8 }}>O animal foi devolvido ou a adoção não vai acontecer?</p>
            <button className="btn ghost" onClick={() => setConfirmando(true)} disabled={salvando}>↩️ Remover vínculo (devolução)</button>
          </>
        ) : (
          <>
            <div className="aviso-castracao pendente">
              Remover o vínculo de <strong>{vinculo.animalNome}</strong> com <strong>{vinculo.pessoaNome}</strong>? O animal ficará sem adotante e voltará para
              &quot;Aguardando adoção&quot; (ou &quot;Em tratamento clínico&quot;, se houver tratamento aberto). Lembretes de castração pendentes serão apagados.
              A pessoa continua cadastrada.
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
              <button className="btn" onClick={removerVinculo} disabled={salvando}>{salvando ? 'Removendo...' : 'Sim, remover vínculo'}</button>
              <button className="btn ghost" onClick={() => setConfirmando(false)} disabled={salvando}>Voltar</button>
            </div>
          </>
        )}
        {erro && <p className="erro-form">{erro}</p>}
      </div>
    </div>,
    document.body
  )
}
