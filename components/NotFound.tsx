import { copy } from "@/data/site"
import { Icon } from "./xp/icons"
import { Wallpaper } from "./xp/Wallpaper"

/**
 * A 404: uma caixa de erro do sistema sobre a área de trabalho vazia. Fala as
 * duas línguas (a 404 não sabe de qual raiz a pessoa veio), e o OK volta
 * para o início.
 */
export function NotFound() {
  return (
    <main className="xp-desktop" id="area-de-trabalho">
      <Wallpaper className="xp-wallpaper" />
      <div className="xp-windows">
        {(["pt", "en"] as const).map((locale, i) => {
          const t = copy[locale].notFound
          return (
            <section
              key={locale}
              role="alertdialog"
              aria-labelledby={`nf-${locale}`}
              aria-describedby={`nf-${locale}-msg`}
              lang={locale === "pt" ? "pt-BR" : "en"}
              className="xp-window"
              data-active={i === 0 || undefined}
              style={{
                width: 380,
                height: "auto",
                left: `calc(50% - 190px + ${i * 48}px)`,
                top: `calc(34% - 70px + ${i * 150}px)`,
                zIndex: 2 - i,
              }}
            >
              <header className="xp-titlebar">
                <Icon name="error" size={16} />
                <h1 id={`nf-${locale}`} className="xp-title">
                  404 — {t.title}
                </h1>
              </header>
              <div className="xp-body">
                <div className="xp-error">
                  <Icon name="error" size={32} />
                  <p id={`nf-${locale}-msg`}>{t.message}</p>
                </div>
                <div className="xp-dialog-actions" style={{ justifyContent: "center" }}>
                  <a className="xp-button" href={locale === "pt" ? "/" : "/en"}>
                    {t.ok}
                  </a>
                </div>
              </div>
            </section>
          )
        })}
      </div>
    </main>
  )
}
