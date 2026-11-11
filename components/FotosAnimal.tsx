// Local no projeto: components/FotosAnimal.tsx (arquivo novo)
// Fotos do animal (SÓ fotos), hospedadas no imgbb.com.
// Fluxo: a foto é reduzida no navegador (máx. 1600 px) → enviada à rota
// /api/upload-foto (que usa a chave secreta do imgbb) → o ENDEREÇO devolvido
// é salvo na tabela animal_fotos do Supabase (rode fotos-animais.sql).
//  - Com "animalId" (edição): cada foto é enviada/removida na hora.
//  - Sem "animalId" (cadastro novo): ficam como rascunho e o formulário
//    envia depois que o animal for salvo (enviarFotos).
//  - GaleriaFotos: só visualização (janelas de detalhes).
// Remover uma foto aqui tira ela do sistema; o arquivo continua no imgbb
// (o link para apagar de lá fica em animal_fotos.delete_url).
'use client'
import { useEffect, useRef, useState } from 'react'
import { createClient } from '@/utils/supabase/client'

const SQL_AVISO = 'As fotos ainda não foram ativadas no banco — rode o arquivo banco-de-dados/fotos-animais.sql no SQL Editor do Supabase.'
const MAX_LADO = 1600
const TIPOS = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
type Foto = { id: string; url: string; url_miniatura: string | null; nome_arquivo: string | null }
type Rascunho = { id: string; file: File; url: string }

/** Reduz a foto (maior lado = 1600 px) e converte para JPEG. Isso mantém o envio abaixo de 4 MB. */
async function reduzir(file: File): Promise<File> {
  const bmp = await createImageBitmap(file).catch(() => null)
  if (!bmp) throw new Error(`Não consegui ler "${file.name}". Use JPG, PNG ou WEBP (fotos HEIC do iPhone precisam ser convertidas).`)
  const escala = Math.min(1, MAX_LADO / Math.max(bmp.width, bmp.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bmp.width * escala); canvas.height = Math.round(bmp.height * escala)
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height) // PNG transparente vira fundo branco
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height)
  bmp.close?.()
  const blob: Blob | null = await new Promise((ok) => canvas.toBlob(ok, 'image/jpeg', 0.82))
  if (!blob) throw new Error(`Não consegui preparar "${file.name}".`)
  return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' })
}

/** Envia as fotos ao imgbb e grava os endereços no banco. Devolve a mensagem de erro (ou null). */
export async function enviarFotos(supabase: ReturnType<typeof createClient>, animalId: string, arquivos: File[]): Promise<string | null> {
  for (const original of arquivos) {
    try {
      const f = await reduzir(original)
      const form = new FormData(); form.append('foto', f)
      const r = await fetch('/api/upload-foto', { method: 'POST', body: form })
      const j: any = await r.json().catch(() => ({}))
      if (!r.ok) return j.erro || `Erro ao enviar "${original.name}".`
      const { error } = await supabase.from('animal_fotos').insert({
        animal_id: animalId, url: j.url, url_miniatura: j.url_miniatura, delete_url: j.delete_url, nome_arquivo: original.name,
      })
      if (error) return error.message.includes('animal_fotos') ? SQL_AVISO : error.message
    } catch (e: any) {
      return e?.message ?? 'Erro ao enviar a foto.'
    }
  }
  return null
}

function useFotos(animalId?: string, recarregar = 0) {
  const supabase = createClient()
  const [itens, setItens] = useState<Foto[]>([])
  const [erro, setErro] = useState<string | null>(null)
  const [carregando, setCarregando] = useState(!!animalId)
  useEffect(() => {
    if (!animalId) return
    let ativo = true
    ;(async () => {
      const { data, error } = await supabase.from('animal_fotos').select('id, url, url_miniatura, nome_arquivo').eq('animal_id', animalId).order('criado_em')
      if (!ativo) return
      if (error) setErro(error.message.includes('animal_fotos') ? SQL_AVISO : error.message)
      else { setItens((data ?? []) as Foto[]); setErro(null) }
      setCarregando(false)
    })()
    return () => { ativo = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animalId, recarregar])
  return { itens, erro, carregando }
}

function Miniatura({ url, grande, nome, aoRemover }: { url: string; grande?: string; nome?: string | null; aoRemover?: () => void }) {
  return (
    <div className="midia-item">
      <a href={grande ?? url} target="_blank" rel="noreferrer" title={nome ?? 'Abrir foto'}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={url} alt={nome ?? 'Foto do animal'} loading="lazy" />
      </a>
      {aoRemover && <button type="button" className="midia-remover" onClick={aoRemover} title="Remover">✕</button>}
    </div>
  )
}

/** Galeria só para leitura. */
export function GaleriaFotos({ animalId }: { animalId: string }) {
  const { itens, erro, carregando } = useFotos(animalId)
  if (carregando) return <p style={{ marginBottom: 16 }}>Carregando fotos...</p>
  if (erro) return <p className="erro-form" style={{ marginBottom: 16 }}>{erro}</p>
  if (itens.length === 0) return <p style={{ marginBottom: 16 }}>Nenhuma foto.</p>
  return <div className="midia-grid" style={{ marginBottom: 16 }}>{itens.map((f) => <Miniatura key={f.id} url={f.url_miniatura || f.url} grande={f.url} nome={f.nome_arquivo} />)}</div>
}

export default function FotosAnimal({ animalId, aoMudarRascunho }: { animalId?: string; aoMudarRascunho?: (arquivos: File[]) => void }) {
  const supabase = createClient()
  const entrada = useRef<HTMLInputElement>(null)
  const [recarregar, setRecarregar] = useState(0)
  const { itens, erro: erroLista } = useFotos(animalId, recarregar)
  const [rascunhos, setRascunhos] = useState<Rascunho[]>([])
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => () => rascunhos.forEach((r) => URL.revokeObjectURL(r.url)), []) // eslint-disable-line react-hooks/exhaustive-deps

  async function escolher(e: React.ChangeEvent<HTMLInputElement>) {
    const arquivos = Array.from(e.target.files ?? [])
    e.target.value = ''
    if (arquivos.length === 0) return
    const validos = arquivos.filter((f) => TIPOS.includes(f.type))
    setErro(validos.length < arquivos.length ? 'Só são aceitas fotos JPG, PNG, WEBP ou GIF.' : null)
    if (validos.length === 0) return
    if (animalId) {
      setEnviando(true)
      const msg = await enviarFotos(supabase, animalId, validos)
      setEnviando(false)
      if (msg) setErro(msg)
      setRecarregar((n) => n + 1)
    } else {
      const novos = [...rascunhos, ...validos.map((file) => ({ id: crypto.randomUUID(), file, url: URL.createObjectURL(file) }))]
      setRascunhos(novos); aoMudarRascunho?.(novos.map((r) => r.file))
    }
  }

  async function removerSalva(f: Foto) {
    const { error } = await supabase.from('animal_fotos').delete().eq('id', f.id)
    if (error) { setErro(error.message); return }
    setRecarregar((n) => n + 1)
  }
  function removerRascunho(id: string) {
    const alvo = rascunhos.find((r) => r.id === id)
    if (alvo) URL.revokeObjectURL(alvo.url)
    const novos = rascunhos.filter((r) => r.id !== id)
    setRascunhos(novos); aoMudarRascunho?.(novos.map((r) => r.file))
  }

  const vazio = itens.length === 0 && rascunhos.length === 0
  return (
    <div>
      {vazio && <span className="dica-campo">Nenhuma foto.</span>}
      <div className="midia-grid">
        {itens.map((f) => <Miniatura key={f.id} url={f.url_miniatura || f.url} grande={f.url} nome={f.nome_arquivo} aoRemover={() => removerSalva(f)} />)}
        {rascunhos.map((r) => <Miniatura key={r.id} url={r.url} nome={r.file.name} aoRemover={() => removerRascunho(r.id)} />)}
      </div>
      <input ref={entrada} type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple hidden onChange={escolher} />
      <button type="button" className="btn ghost small" style={{ marginTop: 8 }} disabled={enviando} onClick={() => entrada.current?.click()}>
        {enviando ? 'Enviando...' : '+ Adicionar fotos'}
      </button>
      <span className="dica-campo" style={{ marginLeft: 10 }}>As fotos são reduzidas e hospedadas no imgbb.{!animalId && ' Serão enviadas ao salvar o cadastro.'}</span>
      {(erro || erroLista) && <p className="erro-form">{erro || erroLista}</p>}
    </div>
  )
}
