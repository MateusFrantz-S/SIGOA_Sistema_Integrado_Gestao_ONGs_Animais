// Local no projeto: utils/supabase/client.ts (SUBSTITUA o arquivo existente)
// Conexão com o banco usada nos componentes do navegador ('use client').
// O banco usado é definido em utils/supabase/config.ts (veja o tutorial lá).
import { createBrowserClient } from '@supabase/ssr'
import { SUPABASE_URL, SUPABASE_KEY } from './config'

export function createClient() {
  return createBrowserClient(SUPABASE_URL, SUPABASE_KEY)
}
