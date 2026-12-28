import { AIAssistant } from "./AIAssistant";
import { AnimationTimeline } from "./AnimationTimeline";
import { CameraController } from "./CameraController";
import { EmailCardManager } from "./EmailCard";
import { ParticleSystem } from "./ParticleSystem";
import { SceneManager } from "./SceneManager";
import {
  getQualityProfile,
  type TimelineSnapshot,
} from "./types";

export interface ExperienceOptions {
  container: HTMLElement;
  onSnapshot?: (snapshot: TimelineSnapshot) => void;
  reducedMotion?: boolean;
}

export class AIEmailExperience {
  private readonly sceneManager: SceneManager;
  private readonly cameraController: CameraController;
  private readonly emails: EmailCardManager;
  private readonly ai: AIAssistant;
  private readonly particles: ParticleSystem;
  private readonly anim: AnimationTimeline;
  private readonly resizeObserver: ResizeObserver;
  private readonly intersectionObserver: IntersectionObserver;
  private readonly onSnapshot?: (snapshot: TimelineSnapshot) => void;
  private readonly reducedMotion: boolean;

  private rafId = 0;
  private visible = true;
  private lastEmit = 0;
  private startClock = performance.now();
  private disposed = false;

  constructor(options: ExperienceOptions) {
    const { container, onSnapshot, reducedMotion = false } = options;
    this.onSnapshot = onSnapshot;
    this.reducedMotion = reducedMotion;

    const quality = getQualityProfile(container.clientWidth || window.innerWidth);
    this.sceneManager = new SceneManager(container, quality);
    this.cameraController = new CameraController();

    this.emails = new EmailCardManager(quality);
    this.sceneManager.scene.add(this.emails.root);

    const beamTargets = this.emails.cards
      .slice(0, 6)
      .map((card) => card.organizedPos.clone());
    this.ai = new AIAssistant(quality, beamTargets);
    this.sceneManager.scene.add(this.ai.group);

    this.particles = new ParticleSystem(quality);
    this.sceneManager.scene.add(this.particles.group);

    this.anim = new AnimationTimeline(this.emails, this.ai, this.cameraController);

    if (reducedMotion) {
      // Present a crisp, calm organized showcase frame under reduced motion
      this.anim.seek(26.5);
      this.anim.pause();
    } else {
      // Start at a rich chaotic overload frame so initial paint immediately tells the story
      this.anim.seek(3.8);
    }

    this.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        this.sceneManager.resize(entry.contentRect.width, entry.contentRect.height);
      }
      this.renderOnce();
    });
    this.resizeObserver.observe(container);

    this.intersectionObserver = new IntersectionObserver(
      (entries) => {
        this.visible = entries.some((e) => e.isIntersecting);
        if (this.visible) {
          this.startLoop();
        }
      },
      { threshold: 0.04 }
    );
    this.intersectionObserver.observe(container);

    container.addEventListener("pointermove", this.handlePointerMove, {
      passive: true,
    });
    container.addEventListener("pointerleave", this.handlePointerLeave, {
      passive: true,
    });
    document.addEventListener("visibilitychange", this.handleVisibility);

    this.renderOnce();
    this.emitSnapshot(true);
    this.startLoop();
  }

  public togglePlay(): boolean {
    if (this.anim.isPaused()) {
      this.anim.play();
    } else {
      this.anim.pause();
    }
    this.emitSnapshot(true);
    return !this.anim.isPaused();
  }

  public replay(): void {
    this.anim.seek(0.2);
    if (!this.reducedMotion) {
      this.anim.play();
    }
    this.renderOnce();
    this.emitSnapshot(true);
  }

  public seekScene(index: number): void {
    this.anim.seekScene(index);
    this.renderOnce();
    this.emitSnapshot(true);
  }

  public seekTime(seconds: number): void {
    this.anim.seek(seconds);
    this.renderOnce();
    this.emitSnapshot(true);
  }

  private handlePointerMove = (e: PointerEvent): void => {
    const el = this.sceneManager.renderer.domElement;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    this.cameraController.setPointer(nx, ny);
  };

  private handlePointerLeave = (): void => {
    this.cameraController.setPointer(0, 0);
  };

  private handleVisibility = (): void => {
    if (!document.hidden && this.visible) {
      this.startLoop();
    }
  };

  private renderOnce(): void {
    const elapsed = (performance.now() - this.startClock) * 0.001;
    const state = this.anim.state;

    this.sceneManager.updateLighting(state, elapsed);
    this.emails.update(state, elapsed);
    this.ai.update(state, elapsed);
    this.particles.update(state, elapsed, this.ai.group.position);
    this.cameraController.update(
      this.sceneManager.camera,
      elapsed,
      this.sceneManager.camera.aspect
    );
    this.sceneManager.render();
  }

  private emitSnapshot(force = false): void {
    if (!this.onSnapshot) return;
    const now = performance.now();
    if (!force && now - this.lastEmit < 100) return;
    this.lastEmit = now;
    this.onSnapshot(this.anim.getSnapshot());
  }

  private tick = (): void => {
    if (this.disposed || !this.visible || document.hidden) {
      this.rafId = 0;
      return;
    }
    this.renderOnce();
    this.emitSnapshot(false);
    this.rafId = requestAnimationFrame(this.tick);
  };

  private startLoop(): void {
    if (!this.rafId && !this.disposed && this.visible && !document.hidden) {
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    this.resizeObserver.disconnect();
    this.intersectionObserver.disconnect();

    const container = this.sceneManager.renderer.domElement.parentElement;
    container?.removeEventListener("pointermove", this.handlePointerMove);
    container?.removeEventListener("pointerleave", this.handlePointerLeave);
    document.removeEventListener("visibilitychange", this.handleVisibility);

    this.anim.kill();
    this.emails.dispose();
    this.ai.dispose();
    this.particles.dispose();
    this.sceneManager.dispose();
  }
}
