import { useEffect, useRef, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { useLanguage } from "../i18n/LanguageContext";
import { AIEmailExperience } from "../three/AIEmailExperience";
import { TOTAL_DURATION, type TimelineSnapshot } from "../three/types";

const INITIAL_SNAPSHOT: TimelineSnapshot = {
  time: 3.8,
  duration: TOTAL_DURATION,
  progress: 3.8 / TOTAL_DURATION,
  sceneIndex: 0,
  sceneKey: "overload",
  automationStep: 0,
  lostCustomerAlert: false,
  overlayOpacity: 1,
  paused: false,
};

export function AIEmailStage() {
  const { t } = useLanguage();
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [snapshot, setSnapshot] = useState<TimelineSnapshot>(INITIAL_SNAPSHOT);
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let instance: AIEmailExperience | null = null;
    try {
      instance = new AIEmailExperience({
        container,
        reducedMotion,
        onSnapshot: (next) => setSnapshot(next),
      });
    } catch {
      setWebglReady(false);
    }

    return () => {
      instance?.dispose();
    };
  }, []);

  const activeCaption = t.emailStory.captions[snapshot.sceneIndex];
  const activeChapter = t.emailStory.chapters[snapshot.sceneIndex];
  const showWorkflowBar = snapshot.sceneIndex === 3;
  const showStandardCaption =
    snapshot.sceneIndex >= 2 && Boolean(activeCaption);

  return (
    <div className="neural-card email-stage-card">
      <div className="email-viewport">
        {webglReady ? (
          <>
            <div
              ref={mountRef}
              className="email-canvas-mount"
              aria-hidden="true"
            />

            <div className="email-hud-top" aria-hidden="true">
              <span className="email-scene-pill mono">
                0{snapshot.sceneIndex + 1} · {activeChapter}
              </span>
            </div>

            {snapshot.lostCustomerAlert && (
              <div className="email-alert-wrap" aria-live="polite">
                <div className="email-alert-badge">
                  <AlertTriangle size={14} aria-hidden="true" />
                  <span>{t.emailStory.lostCustomerBadge}</span>
                </div>
                <span className="email-alert-sub">
                  {t.emailStory.lostCustomerSub}
                </span>
              </div>
            )}

            {showWorkflowBar && (
              <div className="email-workflow-bar" aria-hidden="true">
                {t.emailStory.workflowSteps.map((stepLabel, idx) => (
                  <span
                    key={stepLabel}
                    className={`workflow-chip${
                      idx <= snapshot.automationStep ? " is-active" : ""
                    }${idx === snapshot.automationStep ? " is-current" : ""}`}
                  >
                    {stepLabel}
                  </span>
                ))}
              </div>
            )}

            {showStandardCaption && (
              <div
                className="email-caption"
                style={{ opacity: Math.max(0.2, snapshot.overlayOpacity) }}
                aria-live="polite"
              >
                <span>{activeCaption}</span>
              </div>
            )}
          </>
        ) : (
          <div className="email-fallback">
            <p>{t.emailStory.webglFallback}</p>
          </div>
        )}

        <div className="email-progress-track" aria-hidden="true">
          <div
            className="email-progress-fill"
            style={{ width: `${(snapshot.progress * 100).toFixed(2)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
