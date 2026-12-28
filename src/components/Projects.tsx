import { useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useReveal } from "../hooks/useReveal";
import { useLanguage } from "../i18n/LanguageContext";

interface ProjectsProps {
  onSelectTopic: (briefPrompt: string) => void;
}

export function Projects({ onSelectTopic }: ProjectsProps) {
  const { t } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);
  const { ref, isVisible } = useReveal<HTMLElement>();

  const activeProject = t.projects.items[activeIndex] ?? t.projects.items[0];

  const handleDiscuss = () => {
    onSelectTopic(activeProject.briefPrompt);
    const contactEl = document.getElementById("contact");
    contactEl?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="projects"
      ref={ref}
      className={`band reveal${isVisible ? " is-visible" : ""}`}
    >
      <div className="wrap">
        <div className="projects-header">
          <div>
            <div className="section-kicker">
              <span className="section-index">{t.projects.index}</span>
              <span>{t.projects.label}</span>
            </div>
            <h2 className="section-heading">{t.projects.heading}</h2>
          </div>
          <p className="section-intro">{t.projects.intro}</p>
        </div>

        <div className="explorer-grid">
          <div
            className="explorer-tabs"
            role="tablist"
            aria-label={t.projects.label}
          >
            {t.projects.items.map((project, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={project.id}
                  type="button"
                  role="tab"
                  id={`tab-${project.id}`}
                  aria-selected={isActive}
                  aria-controls={`panel-${project.id}`}
                  className={`explorer-tab${isActive ? " is-active" : ""}`}
                  onClick={() => setActiveIndex(idx)}
                >
                  <span className="explorer-tab-num">{project.index}</span>
                  <span>
                    <span className="explorer-tab-title">{project.title}</span>
                    <span className="explorer-tab-cat">{project.category}</span>
                  </span>
                  <ArrowRight
                    size={16}
                    className="explorer-tab-arrow"
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            id={`panel-${activeProject.id}`}
            aria-labelledby={`tab-${activeProject.id}`}
            className="explorer-panel"
          >
            <div>
              <div className="explorer-panel-meta">
                <span>{activeProject.category}</span>
                <span>
                  {activeProject.index} / 0{t.projects.items.length}
                </span>
              </div>
              <h3>{activeProject.title}</h3>
              <p className="explorer-panel-summary">{activeProject.summary}</p>
            </div>

            <div className="pipeline">
              {activeProject.pipeline.map((step, idx) => (
                <div key={step.label} style={{ display: "contents" }}>
                  <div className="pipeline-step">
                    <span className="pipeline-kicker">
                      {t.projects.pipelineLabels[idx]}
                    </span>
                    <span className="pipeline-label">{step.label}</span>
                    <span className="pipeline-detail">{step.detail}</span>
                  </div>
                  {idx < 2 && (
                    <div className="pipeline-arrow" aria-hidden="true">
                      <ArrowRight size={15} />
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="explorer-footer">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleDiscuss}
              >
                <span>{t.projects.discussCta}</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
