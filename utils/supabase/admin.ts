// Local no projeto: utils/supabase/admin.ts (arquivo novo)
// Conexão do SERVIDOR com poderes de administrador (criar/apagar usuários,
// gerar links de recuperação de senha). Usa a chave SECRETA do Supabase.
//   SUPABASE_SERVICE_ROLE_KEY = chave "secret" (sb_secret_...) ou "service_role"
// ATENÇÃO: essa variável NUNCA pode começar com NEXT_PUBLIC_ e nunca deve ir
// para o GitHub. Só use este arquivo em rotas do servidor (app/api/...).
import { createClient } from '@supabase/supabase-js'
import { SUPABASE_URL } from './config'

export function adminConfigurado(): boolean {
  return !!process.env.SUPABASE_SERVICE_ROLE_KEY
}

export function createAdminClient() {
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!chave) throw new Error('Falta a variável SUPABASE_SERVICE_ROLE_KEY (veja o GUIA-NOVA-ONG.md).')
  return createClient(SUPABASE_URL, chave, { auth: { persistSession: false, autoRefreshToken: false } })
}
