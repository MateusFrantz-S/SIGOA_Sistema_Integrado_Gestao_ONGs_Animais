// Local no projeto: app/login/page.tsx (SUBSTITUA o arquivo existente)
// Tela de login — pode ser vista sem estar logado.
import LoginForm from '@/components/LoginForm'

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ aviso?: string }> }) {
  const { aviso } = await searchParams
  return (
    <div className="login-wrap">
      <LoginForm aviso={aviso} />
    </div>
  )
}
