import type { EmailCardManager } from "../EmailCard";
import type { AIAssistant } from "../AIAssistant";
import type { CameraController } from "../CameraController";
import type { SceneState } from "../types";

export function addProductivityScene(
  tl: gsap.core.Timeline,
  emails: EmailCardManager,
  ai: AIAssistant,
  cam: CameraController,
  state: SceneState
): void {
  const start = 24;

  // Brighter, softer, serene lighting atmosphere
  tl.to(state, {
    clarityLift: 1,
    particleCalm: 1,
    beamOpacity: 0.22,
    swarmOpacity: 0,
    duration: 2.0,
    ease: "power2.inOut",
  }, start);

  // Transition email status indicators to resolved emerald green
  emails.cards.forEach((card, i) => {
    tl.to(card, {
      statusMode: 2,
      duration: 0.9,
      ease: "power2.out",
    }, start + 0.35 + i * 0.14);
  });

  // AI Core pulses calmly behind the organized inbox
  tl.to(ai.group.position, {
    x: 0,
    y: 0.25,
    z: -2.2,
    duration: 2.2,
    ease: "power2.inOut",
  }, start);
  tl.to(state, { orbitIntensity: 0.65, duration: 2.0, ease: "power2.inOut" }, start);

  // Smooth executive lateral glide across the organized dashboard
  tl.to(cam.rig, {
    posX: -0.75,
    posY: 0.48,
    posZ: 9.8,
    lookX: 0,
    lookY: 0.36,
    lookZ: -0.4,
    duration: 2.8,
    ease: "power2.inOut",
  }, start);
  tl.to(cam.rig, {
    posX: 0.65,
    posY: 0.36,
    posZ: 10.2,
    duration: 3.1,
    ease: "power2.inOut",
  }, start + 2.8);
}
