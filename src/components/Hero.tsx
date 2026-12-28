import { ArrowRight } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import { AmbientField3D } from "./AmbientField3D";
import { AIEmailStage } from "./AIEmailStage";

export function Hero() {
  const { t } = useLanguage();

  return (
    <section className="hero" id="top">
      <AmbientField3D />
      <div className="wrap hero-inner">
        <div className="hero-copy">
          <p className="hero-eyebrow">{t.hero.eyebrow}</p>
          <h1 className="hero-title">
            {t.hero.name}
            <span className="hero-role">{t.hero.role}</span>
          </h1>
          <p className="hero-intro">{t.hero.intro}</p>

          <div className="hero-actions">
            <a className="btn btn-primary" href="#projects">
              <span>{t.hero.primaryCta}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a className="btn btn-secondary" href="#contact">
              {t.hero.secondaryCta}
            </a>
          </div>
        </div>

        <AIEmailStage />
      </div>
    </section>
  );
}
