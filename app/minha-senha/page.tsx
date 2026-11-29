// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
import AlterarSenhaForm from '@/components/AlterarSenhaForm'

export default function MinhaSenhaPage() {
  return (
    <>
      <div className="page-header"><h1>Alterar minha senha</h1><p>Troque a senha de acesso da sua conta</p></div>
      <AlterarSenhaForm />
    </>
  )
}
