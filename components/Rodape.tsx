// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Assinatura do projeto, exibida no rodapé de todas as telas.
import { ASSINATURA } from '@/utils/assinatura'

export default function Rodape() {
  return (
    <footer className="rodape" data-autoria={ASSINATURA.marca}>
      Feito por {ASSINATURA.autor} ({ASSINATURA.sigla}) · {ASSINATURA.direitos}
    </footer>
  )
}
