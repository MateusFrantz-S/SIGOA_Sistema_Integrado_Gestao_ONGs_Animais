// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Limites de datas dos formulários: nada no futuro e nada muito antigo.

export const ANOS_MAXIMOS = 30

const pad = (n: number) => String(n).padStart(2, '0')
export const paraISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export function hojeISO(): string { return paraISO(new Date()) }

export function somarAnos(iso: string, anos: number): string {
  const [a, m, d] = iso.split('-').map(Number)
  return paraISO(new Date(a + anos, m - 1, d))
}

/** Data mais antiga aceita (hoje − 30 anos). */
export const minimoISO = () => somarAnos(hojeISO(), -ANOS_MAXIMOS)

const br = (iso: string) => new Date(iso + 'T00:00:00').toLocaleDateString('pt-BR')

/** Confere uma data. Devolve a mensagem de erro, ou null se estiver tudo certo. */
export function validarData(nome: string, valor: string | null | undefined, opc: { min?: string; max?: string } = {}): string | null {
  if (!valor) return null
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return `${nome}: data inválida.`
  const min = opc.min ?? minimoISO()
  const max = opc.max ?? hojeISO()
  if (valor < min) return `${nome}: a data não pode ser anterior a ${br(min)}.`
  if (valor > max) return `${nome}: a data não pode ser posterior a ${br(max)}.`
  return null
}
