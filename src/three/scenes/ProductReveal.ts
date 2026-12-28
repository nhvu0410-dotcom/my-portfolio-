import type { EmailCardManager } from "../EmailCard";
import type { AIAssistant } from "../AIAssistant";
import type { CameraController } from "../CameraController";
import type { SceneState } from "../types";

export function addProductRevealScene(
  tl: gsap.core.Timeline,
  emails: EmailCardManager,
  ai: AIAssistant,
  cam: CameraController,
  state: SceneState
): void {
  const start = 30;

  // Gracefully remove dashboard cards and reply overlays
  tl.to(emails, { dashboardOpacity: 0, duration: 0.85, ease: "power2.in" }, start);
  emails.cards.forEach((card, i) => {
    tl.to(card, {
      baseOpacity: 0,
      duration: 0.7,
      ease: "power2.in",
    }, start + i * 0.03);
    tl.to(card.group.position, {
      z: -2.8,
      duration: 0.85,
      ease: "power2.in",
    }, start + i * 0.03);
  });
  emails.replies.forEach((reply) => {
    tl.to(reply.faceMat, { opacity: 0, duration: 0.55, ease: "power2.in" }, start);
    tl.to(reply.borderMat, { opacity: 0, duration: 0.55, ease: "power2.in" }, start);
  });

  // Bring the AI Core center stage with cinematic rays and slow camera push-in
  tl.to(ai.group.position, {
    x: 0,
    y: 0.12,
    z: 0.35,
    duration: 1.9,
    ease: "power3.out",
  }, start + 0.1);
  tl.to(ai.group.scale, {
    x: 1.24,
    y: 1.24,
    z: 1.24,
    duration: 2.0,
    ease: "power3.out",
  }, start + 0.1);
  tl.to(state, {
    beamOpacity: 0,
    raysOpacity: 0.92,
    orbitIntensity: 0.92,
    clarityLift: 0.35,
    duration: 1.8,
    ease: "power2.out",
  }, start + 0.25);

  tl.to(cam.rig, {
    posX: 0,
    posY: 0.2,
    posZ: 6.7,
    lookX: 0,
    lookY: 0.12,
    lookZ: 0.35,
    driftAmp: 0.04,
    duration: 3.1,
    ease: "power2.inOut",
  }, start + 0.15);

  // Soft fade out on final 0.7s so the loop restarts cleanly at t=0
  tl.to(state, { loopFade: 0, duration: 0.7, ease: "power2.in" }, start + 3.3);
}
