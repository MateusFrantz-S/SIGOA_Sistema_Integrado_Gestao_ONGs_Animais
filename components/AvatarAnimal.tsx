// Local no projeto: components/AvatarAnimal.tsx (arquivo novo)
// Mostra a foto de capa do animal; sem foto, mostra o emoji da espécie.
import { especieIcone } from '@/utils/animais'

export default function AvatarAnimal({ especie, foto }: { especie: string; foto?: string | null }) {
  if (foto) {
    return (
      <div className="avatar com-foto">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={foto} alt="" loading="lazy" />
      </div>
    )
  }
  return <div className="avatar">{especieIcone[especie] || '🐾'}</div>
}
