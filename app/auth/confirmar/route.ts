// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Recebe o link do e-mail de recuperação de senha, valida o código (uso único)
// e leva a pessoa para a tela de escolher a nova senha.
import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function GET(req: NextRequest) {
  const tokenHash = req.nextUrl.searchParams.get('token_hash')
  const tipo = req.nextUrl.searchParams.get('type')
  const destino = req.nextUrl.clone()
  destino.search = ''

  if (!tokenHash || tipo !== 'recovery') { destino.pathname = '/login'; destino.searchParams.set('aviso', 'link'); return NextResponse.redirect(destino) }

  const supabase = await createClient()
  const { error } = await supabase.auth.verifyOtp({ type: 'recovery', token_hash: tokenHash })
  if (error) { destino.pathname = '/login'; destino.searchParams.set('aviso', 'link'); return NextResponse.redirect(destino) }

  destino.pathname = '/redefinir-senha'
  return NextResponse.redirect(destino)
}
