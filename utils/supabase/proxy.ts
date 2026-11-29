// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Verifica o login a cada requisição: quem NÃO está logado é enviado para
// /login (não vê nenhuma página); quem está logado e abre /login volta ao
// painel. Também renova a sessão (cookies) do Supabase.
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { SUPABASE_URL, SUPABASE_KEY } from './config'

export async function atualizarSessao(request: NextRequest) {
  // Páginas e rotas que funcionam SEM login (recuperar senha, aceitar convite, entrar, cron).
  const p = request.nextUrl.pathname
  const publicas = ['/esqueci-senha', '/auth/confirmar', '/api/entrar', '/api/esqueci-senha', '/api/convite/aceitar', '/api/manter-ativo', '/api/avisos-castracao']
  if (publicas.includes(p) || p.startsWith('/convite/')) return NextResponse.next()

  let resposta = NextResponse.next({ request })

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        resposta = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) => resposta.cookies.set(name, value, options))
      },
    },
  })

  // getUser() confere o login direto com o Supabase (mais seguro que só ler o cookie)
  const { data: { user } } = await supabase.auth.getUser()
  const caminho = request.nextUrl.pathname

  const redirecionar = (destino: string) => {
    const url = request.nextUrl.clone()
    url.pathname = destino
    url.search = ''
    const r = NextResponse.redirect(url)
    resposta.cookies.getAll().forEach((c) => r.cookies.set(c))
    return r
  }

  if (!user && caminho !== '/login') return redirecionar('/login')
  if (user && caminho === '/login') return redirecionar('/')
  return resposta
}
