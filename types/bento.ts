export type BentoVariant = "hero" | "wide" | "compact"

export type BentoAccent =
  | "primary"
  | "blue"
  | "emerald"
  | "sky"
  | "amber"
  | "violet"
  | "slate"

/**
 * Interface para um serviço no formato Bento Grid premium.
 */
export interface BentoService {
  /** Peso visual do card no grid */
  variant: BentoVariant
  /** Paleta de destaque do card */
  accent: BentoAccent
  /** Rótulo curto exibido no canto superior */
  label: string
  /** Símbolo visual curto */
  icon: string
  /** Título principal */
  title: string
  /** Descrição curada */
  description: string
  /** Tecnologias ou capacidades principais */
  tags: string[]
  /** Pontos de destaque para cards maiores */
  highlights?: string[]
}
