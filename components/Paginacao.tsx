// Local no projeto: components/Paginacao.tsx (arquivo novo)
'use client'

export default function Paginacao({ pagina, total, porPagina, aoMudar }: { pagina: number; total: number; porPagina: number; aoMudar: (p: number) => void }) {
  const paginas = Math.max(1, Math.ceil(total / porPagina))
  if (total <= porPagina) return <p className="paginacao-info">{total} {total === 1 ? 'resultado' : 'resultados'}</p>
  const inicio = (pagina - 1) * porPagina + 1
  const fim = Math.min(total, pagina * porPagina)
  return (
    <div className="paginacao">
      <span className="paginacao-info">{inicio}–{fim} de {total}</span>
      <div className="paginacao-botoes">
        <button type="button" className="btn ghost small" disabled={pagina <= 1} onClick={() => aoMudar(pagina - 1)}>‹ Anterior</button>
        <span>Página {pagina} de {paginas}</span>
        <button type="button" className="btn ghost small" disabled={pagina >= paginas} onClick={() => aoMudar(pagina + 1)}>Próxima ›</button>
      </div>
    </div>
  )
}
