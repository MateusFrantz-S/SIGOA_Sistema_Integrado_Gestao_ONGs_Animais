// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Barra de pesquisa e filtros de animais (usada em Cadastro, Controle clínico e Adoções).
'use client'
import { FAIXAS_IDADE, FILTROS_VAZIOS, FiltrosAnimal, ETAPA_STATUS, filtrosAtivos } from '@/utils/animais'

function unicos(lista: (string | null | undefined)[]): string[] {
  return Array.from(new Set(lista.filter((x): x is string => !!x && x.trim() !== ''))).sort((a, b) => a.localeCompare(b, 'pt-BR'))
}

export default function FiltrosAnimalBar({
  animais, filtros, aoMudar, mostrarStatus = false,
}: { animais: any[]; filtros: FiltrosAnimal; aoMudar: (f: FiltrosAnimal) => void; mostrarStatus?: boolean }) {
  const especies = unicos(['Gato', 'Cachorro', ...animais.map((a) => a.especie)])
  const racas = unicos(animais.map((a) => a.raca))
  const cores = unicos(animais.map((a) => a.cor))
  const doencas = unicos(animais.flatMap((a) => (a.animal_condicoes ?? []).map((c: any) => c.tipos_condicao?.nome)))
  const temSemRaca = animais.some((a) => !a.raca)
  const set = (campo: keyof FiltrosAnimal, valor: string) => aoMudar({ ...filtros, [campo]: valor })

  return (
    <div className="barra-filtros">
      <input className="busca" type="search" placeholder="🔍 Pesquisar por nome, raça, cor..." value={filtros.busca} onChange={(e) => set('busca', e.target.value)} />
      <select value={filtros.especie} onChange={(e) => set('especie', e.target.value)} aria-label="Espécie">
        <option value="">Espécie: todas</option>
        {especies.map((e) => <option key={e} value={e}>{e}</option>)}
      </select>
      <select value={filtros.raca} onChange={(e) => set('raca', e.target.value)} aria-label="Raça">
        <option value="">Raça: todas</option>
        {temSemRaca && <option value="__sem">Sem raça definida</option>}
        {racas.map((r) => <option key={r} value={r}>{r}</option>)}
      </select>
      <select value={filtros.cor} onChange={(e) => set('cor', e.target.value)} aria-label="Cor">
        <option value="">Cor: todas</option>
        {cores.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
      <select value={filtros.sexo} onChange={(e) => set('sexo', e.target.value)} aria-label="Sexo">
        <option value="">Sexo: todos</option><option value="Macho">Machos</option><option value="Fêmea">Fêmeas</option>
      </select>
      <select value={filtros.castrado} onChange={(e) => set('castrado', e.target.value)} aria-label="Castração">
        <option value="">Castração: todos</option><option value="sim">Castrados</option><option value="nao">Não castrados</option>
      </select>
      <select value={filtros.doenca} onChange={(e) => set('doenca', e.target.value)} aria-label="Doença ou deficiência">
        <option value="">Doença/deficiência: todas</option>
        <option value="__qualquer">Com alguma doença/deficiência</option>
        <option value="__nenhuma">Sem doença/deficiência</option>
        {doencas.map((d) => <option key={d} value={d}>{d}</option>)}
      </select>
      <select value={filtros.idade} onChange={(e) => set('idade', e.target.value)} aria-label="Idade">
        <option value="">Idade: todas</option>
        {FAIXAS_IDADE.map((f) => <option key={f.v} value={f.v}>{f.t}</option>)}
      </select>
      {mostrarStatus && (
        <select value={filtros.status} onChange={(e) => set('status', e.target.value)} aria-label="Status">
          <option value="">Status: todos</option>
          {Object.entries(ETAPA_STATUS).map(([k, v]) => <option key={k} value={k}>{v.texto}</option>)}
        </select>
      )}
      {filtrosAtivos(filtros) && <button type="button" className="btn ghost small" onClick={() => aoMudar(FILTROS_VAZIOS)}>Limpar filtros</button>}
    </div>
  )
}
