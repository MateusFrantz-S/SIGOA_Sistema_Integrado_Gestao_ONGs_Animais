// Local no projeto: utils/supabase/server.ts (SUBSTITUA o arquivo existente)
// Conexão com o banco usada nas páginas do servidor. Lê o login do usuário
// pelos cookies. O banco usado é definido em utils/supabase/config.ts.
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { SUPABASE_URL, SUPABASE_KEY } from './config'

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          // Chamado de um Server Component — pode ignorar: o proxy.ts
          // já renova a sessão do usuário a cada requisição.
        }
      },
    },
  })
}
