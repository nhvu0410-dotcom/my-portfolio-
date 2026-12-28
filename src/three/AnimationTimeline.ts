import gsap from "gsap";
import type { AIAssistant } from "./AIAssistant";
import type { CameraController } from "./CameraController";
import type { EmailCardManager } from "./EmailCard";
import { addAIAutomationScene } from "./scenes/AIAutomation";
import { addAIDiscoveryScene } from "./scenes/AIDiscovery";
import { addEmailOverloadScene } from "./scenes/EmailOverload";
import { addLostCustomerScene } from "./scenes/LostCustomer";
import { addProductRevealScene } from "./scenes/ProductReveal";
import { addProductivityScene } from "./scenes/Productivity";
import { SCENES, TOTAL_DURATION, type SceneState, type TimelineSnapshot } from "./types";

export class AnimationTimeline {
  public readonly timeline: gsap.core.Timeline;
  public readonly state: SceneState;

  constructor(
    emails: EmailCardManager,
    ai: AIAssistant,
    cam: CameraController
  ) {
    this.state = {
      alertPulse: 0,
      chaosAmp: 0,
      swarmOpacity: 0,
      scanWave: 0,
      clarityLift: 0,
      beamOpacity: 0,
      raysOpacity: 0,
      orbitIntensity: 0,
      particleCalm: 0,
      loopFade: 1,
      automationStep: 0,
      lostCustomerAlert: false,
    };

    this.timeline = gsap.timeline({
      repeat: -1,
      defaults: { overwrite: false },
    });

    addEmailOverloadScene(this.timeline, emails, ai, cam, this.state);
    addLostCustomerScene(this.timeline, emails, cam, this.state);
    addAIDiscoveryScene(this.timeline, emails, ai, cam, this.state);
    addAIAutomationScene(this.timeline, emails, ai, cam, this.state);
    addProductivityScene(this.timeline, emails, ai, cam, this.state);
    addProductRevealScene(this.timeline, emails, ai, cam, this.state);

    // Ensure exact 34.0s duration
    this.timeline.totalDuration();
  }

  public play(): void {
    this.timeline.play();
  }

  public pause(): void {
    this.timeline.pause();
  }

  public isPaused(): boolean {
    return this.timeline.paused();
  }

  public seek(seconds: number): void {
    const clamped = Math.max(0, Math.min(TOTAL_DURATION - 0.05, seconds));
    this.timeline.seek(clamped, false);
  }

  public seekScene(sceneIndex: number): void {
    const meta = SCENES[sceneIndex] ?? SCENES[0];
    // Land at an iconic storytelling beat inside each chapter when clicked
    const offsets: Record<number, number> = {
      0: 3.8,
      1: 1.7,
      2: 2.6,
      3: 4.9,
      4: 2.2,
      5: 2.2,
    };
    this.seek(meta.start + (offsets[meta.id] ?? 1.2));
  }

  public getSnapshot(): TimelineSnapshot {
    const t = this.timeline.time() % TOTAL_DURATION;
    let scene = SCENES[0];
    for (let i = 0; i < SCENES.length; i++) {
      if (t >= SCENES[i].start && t < SCENES[i].end) {
        scene = SCENES[i];
        break;
      }
    }

    // Subtle fade envelope inside each scene for clean caption transitions
    const localT = t - scene.start;
    const fadeIn = Math.min(1, localT / 0.45);
    const fadeOut = Math.min(1, (scene.duration - localT) / 0.45);
    const overlayOpacity = Math.max(0, Math.min(fadeIn, fadeOut));

    return {
      time: t,
      duration: TOTAL_DURATION,
      progress: t / TOTAL_DURATION,
      sceneIndex: scene.id,
      sceneKey: scene.key,
      automationStep: this.state.automationStep,
      lostCustomerAlert: this.state.lostCustomerAlert,
      overlayOpacity,
      paused: this.timeline.paused(),
    };
  }

  public kill(): void {
    this.timeline.kill();
  }
}
