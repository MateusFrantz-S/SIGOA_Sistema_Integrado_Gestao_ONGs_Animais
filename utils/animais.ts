// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Funções e textos comuns às telas de animais: status, idade e filtros.

export const especieIcone: Record<string, string> = { Gato: '🐱', Cachorro: '🐶' }
export const especieCor: Record<string, string> = { Gato: 'pink', Cachorro: 'cyan' }

/** Status do animal, a partir da etapa dele no quadro de Adoções. */
export const ETAPA_STATUS: Record<string, { texto: string; cor: string }> = {
  aguardando_adocao: { texto: 'Disponível para adoção', cor: 'green' },
  em_tratamento_clinico: { texto: 'Em tratamento clínico', cor: 'orange' },
  em_processo_adocao: { texto: 'Em processo de adoção', cor: 'cyan' },
  adotado: { texto: 'Adotado', cor: 'purple' },
}

export function idadeEmMeses(nascimento?: string | null): number | null {
  if (!nascimento) return null
  const [a, m, d] = nascimento.split('-').map(Number)
  const hoje = new Date()
  let meses = (hoje.getFullYear() - a) * 12 + (hoje.getMonth() + 1 - m)
  if (hoje.getDate() < d) meses -= 1
  return Math.max(0, meses)
}

export const FAIXAS_IDADE = [
  { v: '0-6', t: 'Até 6 meses' },
  { v: '6-12', t: '6 meses a 1 ano' },
  { v: '12-84', t: '1 a 7 anos' },
  { v: '84+', t: 'Mais de 7 anos' },
  { v: 'sem', t: 'Sem data de nascimento' },
]

export type FiltrosAnimal = {
  busca: string; especie: string; raca: string; cor: string; sexo: string
  castrado: string; doenca: string; idade: string; status: string
}
export const FILTROS_VAZIOS: FiltrosAnimal = { busca: '', especie: '', raca: '', cor: '', sexo: '', castrado: '', doenca: '', idade: '', status: '' }

export function filtrosAtivos(f: FiltrosAnimal): boolean {
  return Object.values(f).some((v) => v !== '')
}

const normalizar = (t?: string | null) => (t ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
export { normalizar }

/** Diz se o animal passa pelos filtros. "etapa" só é usada no filtro de status. */
export function passaFiltro(a: any, f: FiltrosAnimal, etapa?: string): boolean {
  if (f.busca) {
    const alvo = normalizar([a.nome, a.raca, a.cor, a.descricao, a.especie, a.sexo].join(' '))
    if (!normalizar(f.busca).split(/\s+/).every((p) => alvo.includes(p))) return false
  }
  if (f.especie && a.especie !== f.especie) return false
  if (f.raca) {
    if (f.raca === '__sem') { if (a.raca) return false } else if ((a.raca ?? '') !== f.raca) return false
  }
  if (f.cor && (a.cor ?? '') !== f.cor) return false
  if (f.sexo && (a.sexo ?? '') !== f.sexo) return false
  if (f.castrado === 'sim' && !a.castrado) return false
  if (f.castrado === 'nao' && a.castrado) return false
  if (f.doenca) {
    const nomes: string[] = (a.animal_condicoes ?? []).map((c: any) => c.tipos_condicao?.nome).filter(Boolean)
    if (f.doenca === '__qualquer') { if (nomes.length === 0) return false }
    else if (f.doenca === '__nenhuma') { if (nomes.length > 0) return false }
    else if (!nomes.includes(f.doenca)) return false
  }
  if (f.idade) {
    const m = idadeEmMeses(a.data_nascimento_estimada)
    if (f.idade === 'sem') { if (m !== null) return false }
    else {
      if (m === null) return false
      if (f.idade === '0-6' && !(m < 6)) return false
      if (f.idade === '6-12' && !(m >= 6 && m < 12)) return false
      if (f.idade === '12-84' && !(m >= 12 && m < 84)) return false
      if (f.idade === '84+' && !(m >= 84)) return false
    }
  }
  if (f.status && etapa !== f.status) return false
  return true
}
