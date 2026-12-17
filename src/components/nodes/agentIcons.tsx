/**
 * Ícones desenhados à mão pro grupo "Time de agentes" da aba IA — conceitos
 * que nenhuma lib de ícone já usada no projeto tem (agente com habilidades,
 * contrato de entrega entre agentes, nível de consciência, estágio de
 * compra...). Mesmo contrato dos ícones lucide: `size`, `color` e
 * `strokeWidth`, traço em `currentColor` por padrão, grade de 24×24.
 */
import type { ReactNode } from "react";

interface GlyphProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

function makeIcon(name: string, children: ReactNode) {
  function Icon({ size = 24, color = "currentColor", strokeWidth = 2 }: GlyphProps) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {children}
      </svg>
    );
  }
  Icon.displayName = name;
  return Icon;
}

/** Agente: cabeça de robô com antena e uma faísca (ele tem habilidades). */
export const AgentIcon = makeIcon(
  "AgentIcon",
  <>
    <rect x="4" y="9" width="14" height="11" rx="3.5" />
    <path d="M11 9V5.5" />
    <circle cx="11" cy="4.2" r="1.2" />
    <circle cx="8.5" cy="14" r="0.6" fill="currentColor" />
    <circle cx="13.5" cy="14" r="0.6" fill="currentColor" />
    <path d="M9.5 17h3" />
    <path d="M2 13.5v2.5M20 13.5v2.5" />
    <path d="M19.5 2.5v4M17.5 4.5h4" />
  </>,
);

/** Habilidade: selo hexagonal com um raio dentro. */
export const SkillIcon = makeIcon(
  "SkillIcon",
  <>
    <path d="M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z" />
    <path d="M13 6.5L9 12.8h3.2l-1.2 4.7 4-6.3h-3.2z" />
  </>,
);

/** Orquestrador: um centro ligado a quatro pontas (distribui as missões). */
export const OrchestratorIcon = makeIcon(
  "OrchestratorIcon",
  <>
    <circle cx="12" cy="12" r="3" />
    <circle cx="12" cy="3.5" r="1.8" />
    <circle cx="20.5" cy="12" r="1.8" />
    <circle cx="12" cy="20.5" r="1.8" />
    <circle cx="3.5" cy="12" r="1.8" />
    <path d="M12 5.3V9M18.7 12H15M12 18.7V15M5.3 12H9" />
  </>,
);

/** Fundador: pessoa com uma coroa (o único humano da empresa). */
export const FounderIcon = makeIcon(
  "FounderIcon",
  <>
    <path d="M7.5 7V3l2.3 1.8L12 2.5l2.2 2.3L16.5 3v4z" />
    <circle cx="12" cy="11.3" r="2.9" />
    <path d="M5.5 21.5c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
  </>,
);

/** Contrato de entrega: documento saindo com uma seta (o que um agente passa ao próximo). */
export const HandoffIcon = makeIcon(
  "HandoffIcon",
  <>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5" />
    <path d="M14 3v4h4v5" />
    <path d="M8.5 9.5h4M8.5 13h5" />
    <path d="M13 18h8M18 15l3 3-3 3" />
  </>,
);

/** Verificador de qualidade: escudo com check. */
export const QualityCheckIcon = makeIcon(
  "QualityCheckIcon",
  <>
    <path d="M12 3l7 2.8v5.6c0 4.4-3 8-7 9.6-4-1.6-7-5.2-7-9.6V5.8z" />
    <path d="M9 12l2.2 2.2L15.5 10" />
  </>,
);

/** Painel de métricas: velocímetro. */
export const MetricsIcon = makeIcon(
  "MetricsIcon",
  <>
    <path d="M3.5 18a8.5 8.5 0 1 1 17 0" />
    <path d="M12 18l4-5.5" />
    <circle cx="12" cy="18" r="1.2" fill="currentColor" />
    <path d="M6 11.5l1.2 1M12 9v1.5M18 11.5l-1.2 1" />
  </>,
);

/** Jornada do cliente: caminho em S do primeiro contato até o fim. */
export const JourneyIcon = makeIcon(
  "JourneyIcon",
  <>
    <circle cx="5" cy="18" r="2" />
    <path d="M7 18h8a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h8" />
    <circle cx="19" cy="6" r="2" />
  </>,
);

/** Nível de consciência: escada de cinco degraus (do inconsciente ao mais consciente). */
export const AwarenessIcon = makeIcon(
  "AwarenessIcon",
  <>
    <path d="M3 21h3.6v-3.6h3.6v-3.6h3.6v-3.6h3.6V6.6H21" />
    <circle cx="20" cy="3.2" r="1.2" fill="currentColor" />
  </>,
);

/** Estágio de compra: funil em faixas com um marcador apontando a etapa. */
export const BuyingStageIcon = makeIcon(
  "BuyingStageIcon",
  <>
    <path d="M5 4.5h16M8 9.5h10M11 14.5h4M12.5 19.5h1" />
    <path d="M1.5 7.8l2.6 1.7-2.6 1.7z" fill="currentColor" />
  </>,
);
