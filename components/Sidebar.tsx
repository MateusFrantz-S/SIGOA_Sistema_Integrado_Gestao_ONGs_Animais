// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Menu lateral usado em todas as telas (renderizado pelo app/layout.tsx).
// É um "client component" porque precisa saber qual página está ativa
// (usePathname) e controlar a abertura do menu no celular (useState).
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import Logo from './Logo'

const itens = [
  { href: '/', label: 'Painel geral', icone: '◆' },
  { href: '/animais', label: 'Cadastro de animal', icone: '＋' },
  { href: '/clinico', label: 'Controle clínico', icone: '▤' },
  { href: '/adocoes', label: 'Adoções', icone: '♥' },
  { href: '/pessoas', label: 'Pessoas', icone: '☺' },
]

export default function Sidebar({ logado = false, ehAdmin = false, nome = '' }: { logado?: boolean; ehAdmin?: boolean; nome?: string }) {
  const [aberta, setAberta] = useState(false)
  const pathname = usePathname()
  const router = useRouter()

  async function sair() {
    await createClient().auth.signOut()
    setAberta(false)
    router.replace('/login')
    router.refresh()
  }

  // sem login (ou nas telas públicas) não aparece o menu
  const telaPublica = ['/login', '/esqueci-senha', '/redefinir-senha'].includes(pathname) || pathname.startsWith('/convite/')
  if (!logado || telaPublica) return null
  const menu = ehAdmin ? [...itens, { href: '/usuarios', label: 'Usuários', icone: '⚙' }] : itens

  return (
    <>
      <button className="btn-menu-mobile" onClick={() => setAberta(!aberta)}>☰</button>
      <div className={`overlay-mobile ${aberta ? 'ativo' : ''}`} onClick={() => setAberta(false)} />
      <nav className={`sidebar ${aberta ? 'aberta' : ''}`}>
        <div className="brand"><Logo size={30} /><span>SIGOA</span></div>
        {menu.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`nav-item ${pathname === item.href ? 'active' : ''}`}
            onClick={() => setAberta(false)}
          >
            <span className="ic">{item.icone}</span> {item.label}
          </Link>
        ))}
        {nome && <div className="usuario-logado">{nome}{ehAdmin ? ' · admin' : ''}</div>}
        <button type="button" className="nav-item sair" onClick={sair}>
          <span className="ic">⏻</span> Sair
        </button>
      </nav>
    </>
  )
}
