// Local no projeto: components/AvatarAnimal.tsx (SUBSTITUA o arquivo existente)
// Mostra a foto de capa do animal; sem foto, mostra o emoji (da raça, senão da espécie).
'use client'
import { useIconeAnimal } from '@/utils/emojis'

export default function AvatarAnimal({ especie, raca, foto }: { especie: string; raca?: string | null; foto?: string | null }) {
  const { icone } = useIconeAnimal()
  if (foto) {
    return (
      <div className="avatar com-foto">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={foto} alt="" loading="lazy" />
      </div>
    )
  }
  return <div className="avatar">{icone(especie, raca)}</div>
}
