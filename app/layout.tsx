// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Layout raiz: aplica o CSS global e coloca o menu lateral em volta de
// todas as páginas — é aqui que o visual Drácula se aplica ao site inteiro.
import type { Metadata } from 'next'
import Sidebar from '@/components/Sidebar'
import Rodape from '@/components/Rodape'
import './globals.css'
import './sigoa-extra.css'
import { usuarioAtual } from '@/utils/permissoes'
import { ASSINATURA } from '@/utils/assinatura'

export const metadata: Metadata = {
  title: 'SIGOA — Sistema Integrado de Gestão para ONGs de Animais',
  description: 'Sistema integrado de gestão para ONGs de animais',
  authors: [{ name: `${ASSINATURA.autor} (${ASSINATURA.sigla})` }],
  creator: `${ASSINATURA.autor} (${ASSINATURA.sigla})`,
  publisher: ASSINATURA.sigla,
  other: { copyright: ASSINATURA.direitos, 'x-autoria': ASSINATURA.marca },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const u = await usuarioAtual()
  return (
    <html lang="pt-BR" data-autoria={ASSINATURA.marca}>
      <body>
        <Sidebar logado={!!u} ehAdmin={u?.perfil?.papel === 'admin'} nome={u?.perfil?.nome || u?.perfil?.usuario || u?.email || ''} />
        <main className="content">
          <div className="pagina">{children}</div>
          <Rodape />
        </main>
      </body>
    </html>
  )
}
