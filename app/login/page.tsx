// Local no projeto: app/login/page.tsx (arquivo novo)
// Tela de login — única página que pode ser vista sem estar logado.
import LoginForm from '@/components/LoginForm'

export default function LoginPage() {
  return (
    <div className="login-wrap">
      <LoginForm />
    </div>
  )
}
