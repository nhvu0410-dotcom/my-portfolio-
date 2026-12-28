import type { EmailCardManager } from "../EmailCard";
import type { AIAssistant } from "../AIAssistant";
import type { CameraController } from "../CameraController";
import type { SceneState } from "../types";

export function addEmailOverloadScene(
  tl: gsap.core.Timeline,
  emails: EmailCardManager,
  ai: AIAssistant,
  cam: CameraController,
  state: SceneState
): void {
  const start = 0;

  // Initial clean reset at t=0
  tl.set(state, {
    alertPulse: 0,
    chaosAmp: 0,
    swarmOpacity: 0,
    scanWave: 0,
    clarityLift: 0,
    beamOpacity: 0,
    raysOpacity: 0,
    orbitIntensity: 0,
    particleCalm: 0,
    loopFade: 0,
    automationStep: 0,
    lostCustomerAlert: false,
  }, start);

  tl.set(ai, { opacity: 0 }, start);
  tl.set(ai.group.scale, { x: 0.01, y: 0.01, z: 0.01 }, start);
  tl.set(ai.group.position, { x: 0, y: 0.1, z: 0 }, start);
  tl.set(emails, { workstationOpacity: 0, dashboardOpacity: 0 }, start);
  tl.set(emails.workstation.position, { x: 0, y: -0.9, z: 0 }, start);

  tl.set(cam.rig, {
    posX: 0,
    posY: 1.55,
    posZ: 11.4,
    lookX: 0,
    lookY: -0.15,
    lookZ: 0,
    orbitAngle: 0,
    orbitWeight: 0,
    orbitRadius: 8.6,
    driftAmp: 0.16,
  }, start);

  // Smooth fade-in from seamless loop
  tl.to(state, { loopFade: 1, duration: 0.65, ease: "power2.out" }, start);

  // Workstation rises in
  tl.to(emails, { workstationOpacity: 1, duration: 1.1, ease: "power3.out" }, start + 0.1);
  tl.to(emails.workstation.position, { y: 0, duration: 1.3, ease: "power3.out" }, start + 0.1);

  // Swarm sweeps in
  tl.to(state, { swarmOpacity: 0.9, chaosAmp: 0.9, duration: 2.6, ease: "power2.inOut" }, start + 0.5);

  // Main email cards enter chaotically from different directions
  emails.cards.forEach((card, i) => {
    const angle = (i / emails.cards.length) * Math.PI * 2;
    const enterX = Math.cos(angle) * 8.5;
    const enterY = Math.sin(angle) * 5.2 + 1.2;
    const enterZ = -4.2 + (i % 3) * 1.4;

    tl.set(card, { baseOpacity: 0, statusMode: 0 }, start);
    tl.set(card.group.position, { x: enterX, y: enterY, z: enterZ }, start);
    tl.set(card.group.rotation, {
      x: card.chaosRot.x * 2,
      y: card.chaosRot.y * 2,
      z: card.chaosRot.z * 2.5,
    }, start);
    tl.set(card.group.scale, { x: 0.72, y: 0.72, z: 0.72 }, start);

    const delay = start + 0.45 + i * 0.32;
    tl.to(card, { baseOpacity: 1, duration: 0.55, ease: "power2.out" }, delay);
    tl.to(card.group.position, {
      x: card.chaosPos.x,
      y: card.chaosPos.y,
      z: card.chaosPos.z,
      duration: 1.45,
      ease: "power3.out",
    }, delay);
    tl.to(card.group.rotation, {
      x: card.chaosRot.x,
      y: card.chaosRot.y,
      z: card.chaosRot.z,
      duration: 1.45,
      ease: "power3.out",
    }, delay);
    tl.to(card.group.scale, {
      x: card.spec.isVip ? 1.05 : 0.92,
      y: card.spec.isVip ? 1.05 : 0.92,
      z: 1,
      duration: 1.2,
      ease: "power3.out",
    }, delay);
  });

  // Subtle tense alert glow near end of overload
  tl.to(state, { alertPulse: 0.45, duration: 2.2, ease: "power2.inOut" }, start + 3.4);

  // Camera pushes inward toward the overwhelming center
  tl.to(cam.rig, {
    posY: 0.85,
    posZ: 8.8,
    lookY: 0.1,
    duration: 5.5,
    ease: "power2.inOut",
  }, start + 0.3);
}
