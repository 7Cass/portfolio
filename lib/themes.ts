/**
 * Os temas como dados, sem React e sem "use client".
 *
 * Separado de `lib/theme.ts` por um motivo que já custou um bug: uma
 * constante exportada de um módulo "use client" chega a um componente de
 * servidor como REFERÊNCIA de cliente, não como valor. O script do <head>
 * (que a casca, um componente de servidor, escreve inline) virava código
 * inválido e o <head> hidratava fora do lugar. O que o servidor precisa ler
 * mora aqui.
 */

export const THEMES = ["paper", "ink", "signal", "blueprint"] as const
export type Theme = (typeof THEMES)[number]

/** O tema escondido. Só entra no seletor depois do código Konami. */
export const SECRET: Theme = "blueprint"

export const THEME_KEY = "theme"
export const UNLOCK_KEY = "theme-unlocked"

/**
 * Papel e sinal de cada tema, em valor. Repetidos do globals.css porque
 * quem usa precisa do valor e não da variável: o meta `theme-color` (a
 * barra do navegador no celular acompanha o papel) e as amostras do
 * seletor, que mostram cada tema estando em outro.
 */
export const SWATCH: Record<Theme, { paper: string; signal: string }> = {
  paper: { paper: "#eeebe3", signal: "#ff4a14" },
  ink: { paper: "#151412", signal: "#ff4a14" },
  signal: { paper: "#ff7a3a", signal: "#121211" },
  blueprint: { paper: "#1d3f9e", signal: "#ffd23f" },
}

export function isTheme(value: unknown): value is Theme {
  return typeof value === "string" && (THEMES as readonly string[]).includes(value)
}

/** Marca da troca de língua (ver `LangSwitch`). */
export const WIPE_FLAG = "lang-wipe"

/**
 * O script do <head>, antes da primeira pintura: aplica o tema guardado (sem
 * ele quem escolheu Tinta veria um clarão de Papel a cada visita) e, se a
 * página nasce de uma troca de língua, marca o <html> para a placa já
 * começar cobrindo.
 */
export const headScript =
  `try{var t=localStorage.getItem('${THEME_KEY}');if(t&&t!=='paper'&&${JSON.stringify(THEMES)}.indexOf(t)>-1&&` +
  `(t!=='${SECRET}'||localStorage.getItem('${UNLOCK_KEY}'))){document.documentElement.dataset.theme=t}}catch(e){}` +
  `try{if(sessionStorage.getItem('${WIPE_FLAG}')){sessionStorage.removeItem('${WIPE_FLAG}');document.documentElement.classList.add('wipe-enter')}}catch(e){}`
