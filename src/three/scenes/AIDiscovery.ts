import type { EmailCardManager } from "../EmailCard";
import type { AIAssistant } from "../AIAssistant";
import type { CameraController } from "../CameraController";
import type { SceneState } from "../types";

export function addAIDiscoveryScene(
  tl: gsap.core.Timeline,
  emails: EmailCardManager,
  ai: AIAssistant,
  cam: CameraController,
  state: SceneState
): void {
  const start = 11;

  // Pause chaos and clear heavy workstation clutter
  tl.to(state, {
    chaosAmp: 0,
    swarmOpacity: 0.14,
    particleCalm: 0.45,
    duration: 1.1,
    ease: "power2.out",
  }, start);
  tl.to(emails, { workstationOpacity: 0, duration: 1.1, ease: "power2.out" }, start);

  // Materialize sophisticated AI Core at center
  tl.set(ai.group.position, { x: 0, y: 0.1, z: 0 }, start);
  tl.to(ai, { opacity: 1, duration: 1.25, ease: "power3.out" }, start + 0.25);
  tl.to(ai.group.scale, {
    x: 1.05,
    y: 1.05,
    z: 1.05,
    duration: 1.65,
    ease: "expo.out",
  }, start + 0.25);
  tl.to(state, { orbitIntensity: 1, duration: 1.4, ease: "power2.out" }, start + 0.35);

  // Energy discovery wave radiates outward
  tl.fromTo(
    state,
    { scanWave: 0 },
    { scanWave: 1, duration: 1.75, ease: "power2.out" },
    start + 0.65
  );

  // Email cards arrange gently in a wide unobstructed ring around the AI sphere
  emails.cards.forEach((card, i) => {
    const theta = (i / emails.cards.length) * Math.PI * 2;
    const ringR = 4.05;
    const targetX = Math.cos(theta) * ringR;
    const targetY = Math.sin(theta) * 1.85 + 0.1;
    const targetZ = Math.sin(theta) * 1.15 - 0.65;

    tl.to(card, { baseOpacity: 0.84, duration: 0.85, ease: "power2.out" }, start + 0.15);
    tl.to(card.group.position, {
      x: targetX,
      y: targetY,
      z: targetZ,
      duration: 1.25,
      ease: "power3.inOut",
    }, start + 0.05);
    tl.to(card.group.rotation, {
      x: 0,
      y: -Math.cos(theta) * 0.34,
      z: 0,
      duration: 1.2,
      ease: "power3.inOut",
    }, start + 0.05);
    tl.to(card.group.scale, {
      x: 0.62,
      y: 0.62,
      z: 1,
      duration: 1.15,
      ease: "power3.inOut",
    }, start + 0.05);
  });

  // Smooth cinematic camera orbit around the AI core
  tl.to(cam.rig, {
    orbitWeight: 1,
    orbitRadius: 8.6,
    orbitAngle: 0.88,
    posY: 1.05,
    lookX: 0,
    lookY: 0.1,
    lookZ: 0,
    driftAmp: 0.08,
    duration: 4.8,
    ease: "power2.inOut",
  }, start + 0.1);
}
