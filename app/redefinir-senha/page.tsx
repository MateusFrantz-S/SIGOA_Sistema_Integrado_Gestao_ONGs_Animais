// Local no projeto: app/redefinir-senha/page.tsx (arquivo novo)
// Só abre para quem chegou pelo link do e-mail (o proxy exige sessão).
import RedefinirSenhaForm from '@/components/RedefinirSenhaForm'

export default function RedefinirSenhaPage() {
  return <div className="login-wrap"><RedefinirSenhaForm /></div>
}
