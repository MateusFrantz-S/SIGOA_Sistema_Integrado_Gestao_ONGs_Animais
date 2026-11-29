// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Painel geral: só o dashboard com os números da ONG (sem lista de animais).
import { createClient } from '@/utils/supabase/server'
import BarrasHorizontais, { ItemBarra } from '@/components/BarrasHorizontais'
import { ETAPA_STATUS } from '@/utils/animais'

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data: animaisRaw } = await supabase.from('animais').select('id, especie, raca, castrado')
  const animais = (animaisRaw ?? []) as { id: string; especie: string; raca: string | null; castrado: boolean }[]

  const { count: emTratamento } = await supabase
    .from('tratamentos').select('*', { count: 'exact', head: true })
    .in('etapa', ['triagem', 'em_tratamento'])

  const { data: adocoesRaw } = await supabase.from('adocoes').select('animal_id, etapa, data_adocao')
  const adocoes = (adocoesRaw ?? []) as { animal_id: string; etapa: string; data_adocao: string | null }[]

  const emProcessoAdocao = adocoes.filter((a) => a.etapa === 'em_processo_adocao').length
  const hoje = new Date()
  const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString().slice(0, 10)
  const adotadosMes = adocoes.filter((a) => a.etapa === 'adotado' && a.data_adocao && a.data_adocao >= inicioMes).length

  // Por status
  const porStatus: ItemBarra[] = Object.entries(ETAPA_STATUS).map(([etapa, s]) => ({
    rotulo: s.texto, valor: adocoes.filter((a) => a.etapa === etapa).length, cor: s.cor,
  }))

  // Por espécie
  const contaEspecie: Record<string, number> = {}
  for (const a of animais) contaEspecie[a.especie] = (contaEspecie[a.especie] ?? 0) + 1
  const porEspecie: ItemBarra[] = Object.entries(contaEspecie).sort((x, y) => y[1] - x[1])
    .map(([e, v]) => ({ rotulo: e === 'Gato' ? 'Gatos' : e === 'Cachorro' ? 'Cachorros' : e, valor: v, cor: e === 'Gato' ? 'pink' : e === 'Cachorro' ? 'cyan' : 'purple' }))

  // Por raça (separada por espécie)
  const contaRaca = new Map<string, { rotulo: string; valor: number; especie: string }>()
  for (const a of animais) {
    const nome = (a.raca ?? '').trim() || 'Sem raça definida'
    const chave = `${a.especie}|${nome.toLowerCase()}`
    const atual = contaRaca.get(chave)
    if (atual) atual.valor += 1
    else contaRaca.set(chave, { rotulo: `${nome} · ${a.especie}`, valor: 1, especie: a.especie })
  }
  const racasOrdenadas = Array.from(contaRaca.values()).sort((x, y) => y.valor - x.valor || x.rotulo.localeCompare(y.rotulo, 'pt-BR'))
  const MAX_RACAS = 12
  const porRaca: ItemBarra[] = racasOrdenadas.slice(0, MAX_RACAS).map((r) => ({ rotulo: r.rotulo, valor: r.valor, cor: r.especie === 'Gato' ? 'pink' : r.especie === 'Cachorro' ? 'cyan' : 'purple' }))
  const resto = racasOrdenadas.slice(MAX_RACAS).reduce((s, r) => s + r.valor, 0)
  if (resto > 0) porRaca.push({ rotulo: `Outras (${racasOrdenadas.length - MAX_RACAS} raças)`, valor: resto, cor: 'purple' })

  // Castração
  const castrados = animais.filter((a) => a.castrado).length
  const porCastracao: ItemBarra[] = [
    { rotulo: 'Castrados', valor: castrados, cor: 'green' },
    { rotulo: 'Não castrados', valor: animais.length - castrados, cor: 'orange' },
  ]

  // Adoções nos últimos 6 meses
  const ultimos: ItemBarra[] = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1)
    const chave = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    ultimos.push({
      rotulo: `${MESES[d.getMonth()]}/${String(d.getFullYear()).slice(2)}`,
      valor: adocoes.filter((a) => a.etapa === 'adotado' && a.data_adocao?.startsWith(chave)).length,
      cor: 'green',
    })
  }

  return (
    <>
      <div className="page-header">
        <h1>Painel geral</h1>
        <p>Visão rápida da situação atual da ONG</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card purple"><p>Animais cadastrados</p><div className="num">{animais.length}</div></div>
        <div className="stat-card cyan"><p>Em tratamento</p><div className="num">{emTratamento ?? 0}</div></div>
        <div className="stat-card pink"><p>Em processo de adoção</p><div className="num">{emProcessoAdocao}</div></div>
        <div className="stat-card green"><p>Adotados este mês</p><div className="num">{adotadosMes}</div></div>
      </div>

      <div className="dash-grid">
        <section className="dash-card"><h3>Animais por raça</h3><BarrasHorizontais itens={porRaca} vazio="Nenhum animal cadastrado." /></section>
        <section className="dash-card"><h3>Animais por status</h3><BarrasHorizontais itens={porStatus} vazio="Nenhum animal cadastrado." /></section>
        <section className="dash-card"><h3>Animais por espécie</h3><BarrasHorizontais itens={porEspecie} vazio="Nenhum animal cadastrado." /></section>
        <section className="dash-card"><h3>Castração</h3><BarrasHorizontais itens={porCastracao} vazio="Nenhum animal cadastrado." /></section>
        <section className="dash-card dash-largo"><h3>Adoções nos últimos 6 meses</h3><BarrasHorizontais itens={ultimos} vazio="Nenhuma adoção registrada ainda." /></section>
      </div>
    </>
  )
}
