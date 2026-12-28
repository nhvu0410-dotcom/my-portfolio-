import { MessageSquareCode, ScanEye, TrendingUp } from "lucide-react";
import { useReveal } from "../hooks/useReveal";
import { useLanguage } from "../i18n/LanguageContext";
import type { ExpertiseItem } from "../i18n/translations";

function renderIcon(id: ExpertiseItem["id"]) {
  switch (id) {
    case "language":
      return <MessageSquareCode size={20} strokeWidth={1.75} />;
    case "vision":
      return <ScanEye size={20} strokeWidth={1.75} />;
    case "analytics":
      return <TrendingUp size={20} strokeWidth={1.75} />;
  }
}

export function Expertise() {
  const { t } = useLanguage();
  const { ref, isVisible } = useReveal<HTMLElement>();

  return (
    <section
      id="solutions"
      ref={ref}
      className={`band band-surface reveal${isVisible ? " is-visible" : ""}`}
    >
      <div className="wrap editorial-grid">
        <div className="section-aside">
          <div className="section-kicker">
            <span className="section-index">{t.expertise.index}</span>
            <span>{t.expertise.label}</span>
          </div>
          <h2 className="section-heading">{t.expertise.heading}</h2>
          <p className="section-intro">{t.expertise.intro}</p>
        </div>

        <div className="dossier-list">
          {t.expertise.items.map((item) => (
            <article key={item.id} className="dossier-row">
              <span className="dossier-index">{item.index}</span>
              <span className="dossier-icon" aria-hidden="true">
                {renderIcon(item.id)}
              </span>
              <div className="dossier-body">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <div className="tag-row">
                  {item.tags.map((tag) => (
                    <span key={tag} className="tag">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
