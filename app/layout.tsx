// Local no projeto: app/layout.tsx (SUBSTITUA o arquivo já existente)
// Layout raiz: aplica o CSS global e coloca o menu lateral em volta de
// todas as páginas — é aqui que o visual Drácula se aplica ao site inteiro.
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// Criado por Mateus Frantz Schmidt · Licença MIT
import type { Metadata } from 'next'
import Sidebar from '@/components/Sidebar'
import Rodape from '@/components/Rodape'
import './globals.css'
import './sigoa-extra.css'
import { usuarioAtual } from '@/utils/permissoes'

export const metadata: Metadata = {
  title: 'SIGOA — Sistema Integrado de Gestão para ONGs de Animais',
  description: 'Sistema integrado de gestão para ONGs de animais',
  authors: [{ name: 'Mateus Frantz Schmidt' }],
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const u = await usuarioAtual()
  return (
    <html lang="pt-BR">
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
