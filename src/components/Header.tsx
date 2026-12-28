import { useLanguage } from "../i18n/LanguageContext";
import type { Language } from "../i18n/translations";

const LANG_OPTIONS: Array<{ code: Language; label: string; langAttr: string }> = [
  { code: "en", label: "EN", langAttr: "en" },
  { code: "vi", label: "VI", langAttr: "vi" },
  { code: "zh", label: "ZH", langAttr: "zh-Hans" },
];

export function Header() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <a className="brand" href="#top">
          <span className="brand-mark" aria-hidden="true">
            V.
          </span>
          <span>Nguyen Hoang Vu</span>
        </a>

        <nav className="header-nav" aria-label={t.nav.ariaLabel}>
          <div className="nav-links">
            <a className="nav-link" href="#solutions">
              {t.nav.expertise}
            </a>
            <a className="nav-link" href="#projects">
              {t.nav.projects}
            </a>
            <a className="nav-link" href="#contact">
              {t.nav.contact}
            </a>
          </div>

          <div
            className="lang-switch"
            role="group"
            aria-label={t.nav.languageAria}
          >
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                lang={opt.langAttr}
                className="lang-btn"
                aria-pressed={language === opt.code}
                onClick={() => setLanguage(opt.code)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <a className="btn btn-primary btn-sm header-cta" href="#contact">
            {t.nav.cta}
          </a>
        </nav>
      </div>
    </header>
  );
}
