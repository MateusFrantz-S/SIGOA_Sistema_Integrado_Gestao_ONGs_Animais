// Local no projeto: app/minha-senha/page.tsx (arquivo novo)
import AlterarSenhaForm from '@/components/AlterarSenhaForm'

export default function MinhaSenhaPage() {
  return (
    <>
      <div className="page-header"><h1>Alterar minha senha</h1><p>Troque a senha de acesso da sua conta</p></div>
      <AlterarSenhaForm />
    </>
  )
}
