// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Recebe UMA foto (já reduzida no navegador), envia ao imgbb.com com a chave
// secreta guardada no servidor (IMGBB_API_KEY) e devolve os endereços.
// Só usuários logados podem usar. A chave NUNCA vai para o navegador.
import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

const LIMITE_BYTES = 4 * 1024 * 1024 // a Vercel aceita ~4,5 MB por requisição
const TIPOS = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getUser()
  if (!auth.user) return NextResponse.json({ erro: 'Não autenticado.' }, { status: 401 })

  const chave = process.env.IMGBB_API_KEY
  if (!chave) {
    return NextResponse.json({ erro: 'Envio de fotos não configurado: falta a variável IMGBB_API_KEY (veja o GUIA-NOVA-ONG.md).' }, { status: 503 })
  }

  let arquivo: File | null = null
  try {
    const form = await req.formData()
    const f = form.get('foto')
    if (f instanceof File) arquivo = f
  } catch { /* trata abaixo */ }
  if (!arquivo) return NextResponse.json({ erro: 'Nenhuma foto enviada.' }, { status: 400 })
  if (!TIPOS.includes(arquivo.type)) return NextResponse.json({ erro: 'Use fotos JPG, PNG, WEBP ou GIF.' }, { status: 415 })
  if (arquivo.size > LIMITE_BYTES) return NextResponse.json({ erro: 'A foto passa de 4 MB.' }, { status: 413 })

  const corpo = new FormData()
  corpo.append('image', arquivo, arquivo.name || 'foto.jpg')
  try {
    const resp = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(chave)}`, { method: 'POST', body: corpo })
    const json: any = await resp.json().catch(() => null)
    if (!resp.ok || !json?.success) {
      return NextResponse.json({ erro: `O imgbb recusou a foto: ${json?.error?.message ?? resp.status}` }, { status: 502 })
    }
    const d = json.data
    return NextResponse.json({
      url: d.url as string,
      url_miniatura: (d.thumb?.url ?? d.medium?.url ?? null) as string | null,
      delete_url: (d.delete_url ?? null) as string | null,
    })
  } catch {
    return NextResponse.json({ erro: 'Não foi possível falar com o imgbb. Tente de novo.' }, { status: 502 })
  }
}
