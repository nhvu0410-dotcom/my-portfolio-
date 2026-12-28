import type { EmailCardManager } from "../EmailCard";
import type { AIAssistant } from "../AIAssistant";
import type { CameraController } from "../CameraController";
import type { SceneState } from "../types";

export function addAIAutomationScene(
  tl: gsap.core.Timeline,
  emails: EmailCardManager,
  ai: AIAssistant,
  cam: CameraController,
  state: SceneState
): void {
  const start = 16;

  // Return camera cleanly to a clear front executive view of the workflow
  tl.to(cam.rig, {
    orbitWeight: 0,
    posX: 0,
    posY: 0.45,
    posZ: 10.35,
    lookX: 0,
    lookY: 0.38,
    lookZ: -0.25,
    driftAmp: 0.06,
    duration: 1.6,
    ease: "power2.inOut",
  }, start);

  // AI Core steps slightly back to orchestrate the organized inbox grid
  tl.to(ai.group.position, {
    x: 0,
    y: 0.2,
    z: -1.65,
    duration: 1.6,
    ease: "power2.inOut",
  }, start + 0.2);
  tl.to(ai.group.scale, {
    x: 0.78,
    y: 0.78,
    z: 0.78,
    duration: 1.6,
    ease: "power2.inOut",
  }, start + 0.2);

  // Illuminate connection splines & dashboard backdrop
  tl.to(state, { beamOpacity: 0.9, duration: 1.1, ease: "power2.out" }, start + 0.8);
  tl.to(emails, { dashboardOpacity: 1, duration: 1.5, ease: "power2.out" }, start + 1.8);

  // Two calm scanning pulses during intent & classification
  tl.fromTo(state, { scanWave: 0 }, { scanWave: 1, duration: 1.5, ease: "power2.out" }, start + 0.9);
  tl.fromTo(state, { scanWave: 0 }, { scanWave: 1, duration: 1.5, ease: "power2.out" }, start + 3.2);

  // Progress workflow step indicator (0..4)
  tl.set(state, { automationStep: 0 }, start);
  tl.set(state, { automationStep: 1 }, start + 1.5);
  tl.set(state, { automationStep: 2 }, start + 3.1);
  tl.set(state, { automationStep: 3 }, start + 4.7);
  tl.set(state, { automationStep: 4 }, start + 6.1);

  // Classify & fly each email card cleanly into its organized 3x3 dashboard slot
  emails.cards.forEach((card, i) => {
    const tBase = start + 1.1 + i * 0.24;

    // Color transform from chaotic red to category accent
    tl.to(card, { statusMode: 1, duration: 0.85, ease: "power2.out" }, tBase);

    tl.to(card.group.position, {
      x: card.organizedPos.x,
      y: card.organizedPos.y,
      z: card.organizedPos.z,
      duration: 1.85,
      ease: "expo.inOut",
    }, tBase + 0.45);
    tl.to(card.group.rotation, {
      x: 0,
      y: 0,
      z: 0,
      duration: 1.5,
      ease: "power3.out",
    }, tBase + 0.45);
    tl.to(card.group.scale, {
      x: 0.94,
      y: 0.94,
      z: 1,
      duration: 1.4,
      ease: "power3.out",
    }, tBase + 0.45);
    tl.to(card, { baseOpacity: 0.96, duration: 0.9, ease: "power2.out" }, tBase);
  });

  // 3 AI Suggested Reply cards emerge from the AI Core and dock above the 3 columns
  emails.replies.forEach((reply, idx) => {
    const rStart = start + 4.4 + idx * 0.35;
    tl.set(reply.group.position, { x: 0, y: 0.2, z: -0.9 }, rStart);
    tl.set(reply.group.scale, { x: 0.1, y: 0.1, z: 1 }, rStart);
    tl.to(reply.faceMat, { opacity: 0.98, duration: 0.55, ease: "power2.out" }, rStart);
    tl.to(reply.borderMat, { opacity: 0.85, duration: 0.55, ease: "power2.out" }, rStart);
    tl.to(reply.group.position, {
      x: reply.targetPos.x,
      y: reply.targetPos.y,
      z: reply.targetPos.z,
      duration: 1.35,
      ease: "power3.out",
    }, rStart);
    tl.to(reply.group.scale, {
      x: 1.0,
      y: 1.0,
      z: 1,
      duration: 1.35,
      ease: "power3.out",
    }, rStart);
  });
}
