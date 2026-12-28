import type { EmailCardManager } from "../EmailCard";
import type { CameraController } from "../CameraController";
import type { SceneState } from "../types";

export function addLostCustomerScene(
  tl: gsap.core.Timeline,
  emails: EmailCardManager,
  cam: CameraController,
  state: SceneState
): void {
  const start = 6;
  const vip = emails.getVipCard();

  // Bring VIP customer inquiry briefly into sharp hero focus
  tl.to(vip.group.position, {
    x: 0,
    y: 0.2,
    z: 1.9,
    duration: 1.15,
    ease: "power3.out",
  }, start);
  tl.to(vip.group.rotation, {
    x: 0,
    y: 0,
    z: 0,
    duration: 1.15,
    ease: "power3.out",
  }, start);
  tl.to(vip.group.scale, {
    x: 1.32,
    y: 1.32,
    z: 1,
    duration: 1.15,
    ease: "power3.out",
  }, start);

  // Camera pushes closely onto the VIP customer email
  tl.to(cam.rig, {
    posX: 0,
    posY: 0.3,
    posZ: 6.1,
    lookX: 0,
    lookY: 0.2,
    lookZ: 1.4,
    driftAmp: 0.06,
    duration: 1.4,
    ease: "power2.inOut",
  }, start);

  // Other emails push inward and bury the important customer inquiry
  emails.cards.forEach((card, i) => {
    if (card.spec.isVip) return;
    const buryDelay = start + 1.65 + (i % 4) * 0.16;
    const coverX = ((i % 3) - 1) * 0.95 + Math.sin(i) * 0.25;
    const coverY = (Math.floor(i / 3) - 1.2) * 0.55;
    const coverZ = 2.45 + (i % 3) * 0.22;

    tl.to(card.group.position, {
      x: coverX,
      y: coverY,
      z: coverZ,
      duration: 1.5,
      ease: "power2.inOut",
    }, buryDelay);
    tl.to(card.group.rotation, {
      x: Math.sin(i * 1.4) * 0.08,
      y: Math.cos(i * 1.2) * 0.12,
      z: Math.sin(i * 2.1) * 0.12,
      duration: 1.4,
      ease: "power2.inOut",
    }, buryDelay);
  });

  // VIP card gets buried and drifts away into background darkness
  tl.to(vip.group.position, {
    z: -3.2,
    y: -0.55,
    duration: 1.75,
    ease: "power2.in",
  }, start + 2.35);
  tl.to(vip, {
    baseOpacity: 0.12,
    duration: 1.5,
    ease: "power2.in",
  }, start + 2.5);
  tl.to(vip.group.scale, {
    x: 0.72,
    y: 0.72,
    z: 1,
    duration: 1.6,
    ease: "power2.in",
  }, start + 2.4);

  // Trigger crimson "CUSTOMER LOST" alert beat
  tl.to(state, { alertPulse: 1, duration: 0.55, ease: "power2.out" }, start + 2.25);
  tl.set(state, { lostCustomerAlert: true }, start + 2.25);
  tl.to(cam.rig, {
    posZ: 7.4,
    posY: 0.5,
    lookZ: 0,
    duration: 1.8,
    ease: "power2.inOut",
  }, start + 2.8);

  // Clean exit of alert before AI Discovery
  tl.set(state, { lostCustomerAlert: false }, start + 4.75);
  tl.to(state, { alertPulse: 0, duration: 0.65, ease: "power2.out" }, start + 4.4);
}
