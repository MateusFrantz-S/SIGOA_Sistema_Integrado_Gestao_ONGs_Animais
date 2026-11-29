// ============================================================================
// SIGOA — Sistema Integrado de Gestão para ONGs de Animais
// © 2026 Mateus Frantz Schmidt (MFS). Todos os direitos reservados. [MFS-SIGOA-2026]
// Protegido pelo arquivo LICENSE: é proibido modificar, redistribuir ou vender
// este código sem autorização escrita do autor.
// ============================================================================
// Logo do SIGOA: patinha com um coração na almofada, sobre fundo roxo→rosa
// (paleta Drácula). Desenho original, feito para este projeto.
export default function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="SIGOA" style={{ flexShrink: 0 }}>
      <defs>
        <linearGradient id="sigoa-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#bd93f9" />
          <stop offset="1" stopColor="#ff79c6" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#sigoa-grad)" />
      <g fill="#f8f8f2">
        <ellipse cx="17" cy="28" rx="5" ry="7" transform="rotate(-22 17 28)" />
        <ellipse cx="27.5" cy="19.5" rx="5" ry="7.5" transform="rotate(-6 27.5 19.5)" />
        <ellipse cx="38.5" cy="19.5" rx="5" ry="7.5" transform="rotate(6 38.5 19.5)" />
        <ellipse cx="49" cy="28" rx="5" ry="7" transform="rotate(22 49 28)" />
        <path d="M32 54 C18 45 19 33 26.5 33 C29.5 33 31.5 35 32 36.5 C32.5 35 34.5 33 37.5 33 C45 33 46 45 32 54 Z" />
      </g>
    </svg>
  )
}
