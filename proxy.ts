// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Porteiro do site: roda antes de qualquer página. Sem login → /login.
// (No Next.js 16 o antigo "middleware.ts" se chama "proxy.ts".)
import type { NextRequest } from 'next/server'
import { atualizarSessao } from '@/utils/supabase/proxy'

export async function proxy(request: NextRequest) {
  return atualizarSessao(request)
}

export const config = {
  // tudo, exceto arquivos internos do Next, imagens e o favicon
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)'],
}
