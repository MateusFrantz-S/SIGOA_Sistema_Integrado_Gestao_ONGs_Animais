// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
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
