import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import type { QualityProfile, SceneState } from "./types";

export class SceneManager {
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly renderer: THREE.WebGLRenderer;
  public readonly composer: EffectComposer | null = null;
  public readonly bloomPass: UnrealBloomPass | null = null;
  public readonly quality: QualityProfile;

  private readonly hemiLight: THREE.HemisphereLight;
  private readonly keyLight: THREE.DirectionalLight;
  private readonly rimLight: THREE.DirectionalLight;
  private readonly cyanPoint: THREE.PointLight;
  private readonly alertPoint: THREE.PointLight;
  private readonly fog: THREE.FogExp2;

  private readonly colorNavy = new THREE.Color(0x060d1f);
  private readonly colorClarity = new THREE.Color(0x0b1a36);
  private readonly colorBlueRim = new THREE.Color(0x2563eb);
  private readonly colorCyan = new THREE.Color(0x22d3ee);
  private readonly colorAlert = new THREE.Color(0xef4444);

  constructor(container: HTMLElement, quality: QualityProfile) {
    this.quality = quality;

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    this.scene = new THREE.Scene();
    this.scene.background = this.colorNavy.clone();
    this.fog = new THREE.FogExp2(0x060d1f, 0.032);
    this.scene.fog = this.fog;

    this.camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);
    this.camera.position.set(0, 1.35, 10.6);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !quality.isMobile,
      alpha: false,
      powerPreference: quality.isMobile ? "default" : "high-performance",
    });
    this.renderer.setPixelRatio(quality.pixelRatio);
    this.renderer.setSize(width, height, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;

    container.appendChild(this.renderer.domElement);

    // Balanced cinematic lighting rig
    this.hemiLight = new THREE.HemisphereLight(0x8ec5ff, 0x091124, 0.78);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xdcebff, 1.25);
    this.keyLight.position.set(5, 7, 8);
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(this.colorBlueRim.clone(), 0.95);
    this.rimLight.position.set(-7, 3, -6);
    this.scene.add(this.rimLight);

    this.cyanPoint = new THREE.PointLight(this.colorCyan.clone(), 2.2, 18, 1.6);
    this.cyanPoint.position.set(0, 0.6, 2.2);
    this.scene.add(this.cyanPoint);

    this.alertPoint = new THREE.PointLight(this.colorAlert.clone(), 0, 14, 1.6);
    this.alertPoint.position.set(-1.4, 0.2, 3.8);
    this.scene.add(this.alertPoint);

    if (quality.enableBloom) {
      const composer = new EffectComposer(this.renderer);
      const renderPass = new RenderPass(this.scene, this.camera);
      const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        quality.bloomStrength,
        0.38,
        0.66
      );
      const outputPass = new OutputPass();
      composer.addPass(renderPass);
      composer.addPass(bloomPass);
      composer.addPass(outputPass);
      this.composer = composer;
      this.bloomPass = bloomPass;
    }
  }

  public updateLighting(state: SceneState, elapsed: number): void {
    const clarity = state.clarityLift;
    const bg = this.scene.background as THREE.Color;
    bg.copy(this.colorNavy).lerp(this.colorClarity, clarity);
    this.fog.color.copy(bg);
    this.fog.density = THREE.MathUtils.lerp(0.033, 0.022, clarity);

    this.hemiLight.intensity = THREE.MathUtils.lerp(0.75, 1.18, clarity);
    this.keyLight.intensity = THREE.MathUtils.lerp(1.2, 1.55, clarity);
    this.cyanPoint.intensity =
      1.8 + state.orbitIntensity * 1.4 + Math.sin(elapsed * 2.2) * 0.22;

    const redPulse = 0.65 + 0.35 * Math.sin(elapsed * 6.5);
    this.alertPoint.intensity = state.alertPulse * 4.2 * redPulse;

    if (this.bloomPass) {
      this.bloomPass.strength =
        this.quality.bloomStrength + state.orbitIntensity * 0.08;
    }
  }

  public resize(width: number, height: number): void {
    if (width <= 0 || height <= 0) return;
    const aspect = width / height;
    this.camera.aspect = aspect;
    // Slight vertical FOV adjustment on narrow mobile aspect ratios so full scene fits
    this.camera.fov = aspect < 1.45 ? 46 : 40;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.composer?.setSize(width, height);
    this.bloomPass?.resolution.set(width, height);
  }

  public render(): void {
    if (this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  public dispose(): void {
    if (this.composer) {
      this.composer.passes.forEach((pass) => {
        const disposable = pass as unknown as { dispose?: () => void };
        disposable.dispose?.();
      });
      this.composer.dispose();
    }
    this.renderer.dispose();
    this.renderer.domElement.parentNode?.removeChild(this.renderer.domElement);
  }
}
