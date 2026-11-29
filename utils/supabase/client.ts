// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Conexão com o banco usada nos componentes do navegador ('use client').
// O banco usado é definido em utils/supabase/config.ts (veja o tutorial lá).
import { createBrowserClient } from '@supabase/ssr'
import { SUPABASE_URL, SUPABASE_KEY } from './config'

export function createClient() {
  return createBrowserClient(SUPABASE_URL, SUPABASE_KEY)
}
