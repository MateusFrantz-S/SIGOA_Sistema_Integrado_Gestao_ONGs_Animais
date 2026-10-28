// Local no projeto: components/Sidebar.tsx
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
  // ▦ PRODUTOS/ESTOQUE DESATIVADO NO MVP 1 - basta descomentar a linha abaixo para reativar
  // { href: '/produtos', label: 'Produtos', icone: '▦' },
]

export default function Sidebar() {
  const [aberta, setAberta] = useState(false)
  const pathname = usePathname()
  const router = useRouter()

  async function sair() {
    await createClient().auth.signOut()
    setAberta(false)
    router.replace('/login')
    router.refresh()
  }

  // na tela de login não aparece o menu
  if (pathname === '/login') return null

  return (
    <>
      <button className="btn-menu-mobile" onClick={() => setAberta(!aberta)}>☰</button>
      <div className={`overlay-mobile ${aberta ? 'ativo' : ''}`} onClick={() => setAberta(false)} />
      <nav className={`sidebar ${aberta ? 'aberta' : ''}`}>
        <div className="brand"><Logo size={30} /><span>SIGOA</span></div>
        {itens.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`nav-item ${pathname === item.href ? 'active' : ''}`}
            onClick={() => setAberta(false)}
          >
            <span className="ic">{item.icone}</span> {item.label}
          </Link>
        ))}
        <button type="button" className="nav-item sair" onClick={sair}>
          <span className="ic">⏻</span> Sair
        </button>
      </nav>
    </>
  )
}
