// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Gráfico de barras simples (só CSS) para o painel.
export type ItemBarra = { rotulo: string; valor: number; cor?: string }

export default function BarrasHorizontais({ itens, vazio = 'Sem dados ainda.' }: { itens: ItemBarra[]; vazio?: string }) {
  const max = Math.max(1, ...itens.map((i) => i.valor))
  const total = itens.reduce((s, i) => s + i.valor, 0)
  if (itens.length === 0 || total === 0) return <p>{vazio}</p>
  return (
    <div className="barras">
      {itens.map((i) => (
        <div className="barra-linha" key={i.rotulo}>
          <span className="barra-rotulo" title={i.rotulo}>{i.rotulo}</span>
          <div className="barra-trilho"><div className={`barra-preench ${i.cor ?? 'purple'}`} style={{ width: `${(i.valor / max) * 100}%` }} /></div>
          <span className="barra-valor">{i.valor}</span>
        </div>
      ))}
    </div>
  )
}
