/**
 * Os esquemas de cor como dados, sem React e sem "use client".
 *
 * Separado de `lib/theme.ts` por um motivo que já custou um bug: uma
 * constante exportada de um módulo "use client" chega a um componente de
 * servidor como REFERÊNCIA de cliente, não como valor. O script do <head>
 * (que a casca, um componente de servidor, escreve inline) virava código
 * inválido e o <head> hidratava fora do lugar. O que o servidor precisa ler
 * mora aqui.
 */

export const THEMES = ["blue", "olive", "silver", "classic"] as const
export type Theme = (typeof THEMES)[number]

/** O esquema escondido. Só entra nas Propriedades de Vídeo depois do código Konami. */
export const SECRET: Theme = "classic"

export const THEME_KEY = "xp-theme"
export const UNLOCK_KEY = "xp-theme-unlocked"

/**
 * A cor da barra de tarefas de cada esquema, em valor: o meta `theme-color`
 * (a barra do navegador no celular acompanha a barra de tarefas) e as
 * amostras das Propriedades de Vídeo precisam do valor, não da variável.
 */
export const SWATCH: Record<Theme, { bar: string; accent: string; face: string }> = {
  blue: { bar: "#245edb", accent: "#3a8e26", face: "#ece9d8" },
  olive: { bar: "#8c9c5c", accent: "#3a8e26", face: "#ece9d8" },
  silver: { bar: "#a3a3b8", accent: "#3a8e26", face: "#e0dfe3" },
  classic: { bar: "#d4d0c8", accent: "#0a246a", face: "#d4d0c8" },
}

export function isTheme(value: unknown): value is Theme {
  return typeof value === "string" && (THEMES as readonly string[]).includes(value)
}

/**
 * A sessão já ligou o computador: a troca de língua e o F5 não passam pelo
 * boot de novo. Guardado no sessionStorage, então uma aba nova liga do zero.
 */
export const BOOTED_KEY = "xp-booted"

/** As janelas abertas, guardadas na troca de língua (ver `lib/wm.ts`). */
export const SESSION_KEY = "xp-session"

/**
 * O script do <head>, antes da primeira pintura:
 *
 * - aplica o esquema guardado (sem ele quem escolheu Prateado veria um
 *   clarão de Azul a cada visita);
 * - marca `booted` no <html> se esta aba já passou pelo boot, ou se a pessoa
 *   pede menos movimento — o CSS esconde a tela de boot antes de ela pintar;
 * - marca `restoring` se há janelas guardadas, para o desktop não mostrar a
 *   janela padrão um quadro antes de restaurar as da outra língua.
 */
export const headScript =
  `try{var d=document.documentElement,t=localStorage.getItem('${THEME_KEY}');if(t&&t!=='blue'&&${JSON.stringify(THEMES)}.indexOf(t)>-1&&` +
  `(t!=='${SECRET}'||localStorage.getItem('${UNLOCK_KEY}'))){d.dataset.theme=t}}catch(e){}` +
  `try{if(sessionStorage.getItem('${BOOTED_KEY}')||matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('booted')}` +
  `if(sessionStorage.getItem('${SESSION_KEY}')){d.classList.add('restoring')}}catch(e){}`
