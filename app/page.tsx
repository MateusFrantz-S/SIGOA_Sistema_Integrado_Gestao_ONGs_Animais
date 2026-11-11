// Local no projeto: app/page.tsx (SUBSTITUA o arquivo existente —
// é o mesmo arquivo que hoje mostra a tela de Categorias; a tela de
// Categorias continua existindo em app/categorias/page.tsx)
import { createClient } from '@/utils/supabase/server'
import AnimalResumoCard from '@/components/AnimalResumoCard'

export default async function DashboardPage() {
  const supabase = await createClient()

  const { count: totalAnimais } = await supabase
    .from('animais').select('*', { count: 'exact', head: true })

  const { count: emTratamento } = await supabase
    .from('tratamentos').select('*', { count: 'exact', head: true })
    .in('etapa', ['triagem', 'em_tratamento'])

  const { count: emProcessoAdocao } = await supabase
    .from('adocoes').select('*', { count: 'exact', head: true })
    .eq('etapa', 'em_processo_adocao')

  const inicioMes = new Date()
  inicioMes.setDate(1)
  const { count: adotadosMes } = await supabase
    .from('adocoes').select('*', { count: 'exact', head: true })
    .eq('etapa', 'adotado')
    .gte('data_adocao', inicioMes.toISOString().slice(0, 10))

  // Animais aguardando adoção: busca a partir de "adocoes" (toda vez que
  // um animal é cadastrado, o gatilho do banco já cria essa linha) e traz
  // junto os dados do animal (animais é uma tabela relacionada por FK).
  const { data: aguardando } = await supabase
    .from('adocoes')
    .select('animal_id, animais(id, nome, especie, raca, descricao, castrado)')
    .eq('etapa', 'aguardando_adocao')

  // Animais em tratamento clínico (etapa da adoção sincronizada com o Controle clínico)
  const { data: emClinico } = await supabase
    .from('adocoes')
    .select('animal_id, animais(id, nome, especie, raca, descricao, castrado)')
    .eq('etapa', 'em_tratamento_clinico')

  // Animais adotados: os 12 mais recentes, com o nome do adotante
  const { data: adotados, count: totalAdotados } = await supabase
    .from('adocoes')
    .select('animal_id, data_adocao, animais(id, nome, especie, raca, descricao, castrado), pessoas(nome)', { count: 'exact' })
    .eq('etapa', 'adotado')
    .order('data_adocao', { ascending: false, nullsFirst: false })
    .limit(12)

  return (
    <>
      <div className="page-header">
        <h1>Painel geral</h1>
        <p>Visão rápida da situação atual da ONG</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card purple"><p>Animais cadastrados</p><div className="num">{totalAnimais ?? 0}</div></div>
        <div className="stat-card cyan"><p>Em tratamento</p><div className="num">{emTratamento ?? 0}</div></div>
        <div className="stat-card pink"><p>Em processo de adoção</p><div className="num">{emProcessoAdocao ?? 0}</div></div>
        <div className="stat-card green"><p>Adotados este mês</p><div className="num">{adotadosMes ?? 0}</div></div>
      </div>

      <div className="section-title">Aguardando adoção</div>
      <div className="animal-grid">
        {aguardando && aguardando.length > 0 ? (
          aguardando.map((item: any) => item.animais ? <AnimalResumoCard key={item.animais.id} animal={item.animais} /> : null)
        ) : (
          <p>Nenhum animal aguardando adoção no momento.</p>
        )}
      </div>

      <div className="section-title" style={{ marginTop: 28 }}>Em tratamento clínico</div>
      <div className="animal-grid">
        {emClinico && emClinico.length > 0 ? (
          emClinico.map((item: any) => item.animais ? <AnimalResumoCard key={item.animais.id} animal={item.animais} /> : null)
        ) : (
          <p>Nenhum animal em tratamento clínico no momento.</p>
        )}
      </div>

      <div className="section-title" style={{ marginTop: 28 }}>Adotados</div>
      <div className="animal-grid">
        {adotados && adotados.length > 0 ? (
          adotados.map((item: any) => {
            if (!item.animais) return null
            const quando = item.data_adocao ? new Date(item.data_adocao + 'T00:00:00').toLocaleDateString('pt-BR') : null
            const rodape = [item.pessoas?.nome ? `Adotado por ${item.pessoas.nome}` : 'Adotado', quando].filter(Boolean).join(' · ')
            return <AnimalResumoCard key={item.animais.id} animal={item.animais} rodape={rodape} />
          })
        ) : (
          <p>Nenhum animal adotado ainda.</p>
        )}
      </div>
      {(totalAdotados ?? 0) > 12 && <p style={{ marginTop: 10, fontSize: 13 }}>Mostrando os 12 adotados mais recentes, de {totalAdotados}.</p>}
    </>
  )
}
