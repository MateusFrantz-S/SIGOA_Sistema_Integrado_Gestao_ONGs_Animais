// Local no projeto: app/auth/confirmar/route.ts (arquivo novo)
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
