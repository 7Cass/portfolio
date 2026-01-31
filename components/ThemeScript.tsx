"use client"

import Script from "next/script"

export function ThemeScript() {
  return (
    <Script
      id="theme-script"
      strategy="beforeInteractive"
      dangerouslySetInnerHTML={{
        __html: `
          (function() {
            const stored = localStorage.getItem('theme');
            const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
            const theme = stored === 'light' || stored === 'dark' ? stored : systemTheme;
            document.documentElement.classList.add(theme);
            document.documentElement.style.backgroundColor = theme === 'dark' ? '#0a0a0a' : '#fafafa';
          })();
        `,
      }}
    />
  )
}
