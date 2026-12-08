export function ThemeScript() {
  // Roda antes da primeira pintura para evitar flash de tema.
  // So aplica a classe: a cor de fundo vem de globals.css, senao o
  // estilo inline sobrevive a troca de tema e prende o <html> na cor inicial.
  return (
    <script
      // Extensoes de navegador reescrevem tags de script antes da hidratacao:
      // esvaziam o conteudo inline e apontam um src proprio. O React compara,
      // ve conteudo e atributos diferentes do que serviu, e avisa a cada load.
      // O `suppressHydrationWarning` do <html> nao alcanca descendentes, entao
      // a supressao precisa estar aqui. Nao esconde bug nosso: este script nao
      // tem estado e nunca difere entre servidor e cliente por conta propria.
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: `
          (function() {
            try {
              var stored = localStorage.getItem('theme');
              var theme = stored === 'light' || stored === 'dark'
                ? stored
                : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
              document.documentElement.classList.add(theme);
            } catch (e) {
              document.documentElement.classList.add('light');
            }
          })();
        `,
      }}
    />
  )
}
