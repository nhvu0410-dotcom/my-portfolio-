import * as THREE from "three";
import type { QualityProfile, SceneState } from "./types";

const PARTICLE_VERTEX = /* glsl */ `
  attribute float aScale;
  uniform float uPixelRatio;
  uniform float uSize;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = uSize * aScale * uPixelRatio * (10.0 / max(-mvPosition.z, 1.0));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const PARTICLE_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;

  void main() {
    float dist = length(gl_PointCoord - 0.5);
    float alpha = smoothstep(0.5, 0.05, dist) * uOpacity;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

export class ParticleSystem {
  public readonly group = new THREE.Group();

  private readonly ambientGeo: THREE.BufferGeometry;
  private readonly ambientMat: THREE.ShaderMaterial;
  private readonly ambientBase: Float32Array;
  private readonly ambientPhases: Float32Array;

  private readonly orbitGeo: THREE.BufferGeometry;
  private readonly orbitMat: THREE.ShaderMaterial;
  private readonly orbitRadii: Float32Array;
  private readonly orbitAngles: Float32Array;
  private readonly orbitHeights: Float32Array;
  private readonly orbitSpeeds: Float32Array;
  private readonly orbitPoints: THREE.Points;

  private readonly colorChaos = new THREE.Color(0x60a5fa);
  private readonly colorCalm = new THREE.Color(0x67e8f9);

  constructor(quality: QualityProfile) {
    // Ambient atmospheric particles
    const aCount = quality.ambientParticles;
    const aPos = new Float32Array(aCount * 3);
    const aScale = new Float32Array(aCount);
    this.ambientBase = new Float32Array(aCount * 3);
    this.ambientPhases = new Float32Array(aCount);

    for (let i = 0; i < aCount; i++) {
      const x = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 14 - 7;
      const y = (Math.sin(i * 78.233) * 19532.123 % 1) * 8.5 - 4.25;
      const z = (Math.cos(i * 39.425) * 28412.67 % 1) * 12 - 6.5;
      aPos[i * 3] = x;
      aPos[i * 3 + 1] = y;
      aPos[i * 3 + 2] = z;
      this.ambientBase[i * 3] = x;
      this.ambientBase[i * 3 + 1] = y;
      this.ambientBase[i * 3 + 2] = z;
      aScale[i] = 0.55 + Math.abs(Math.sin(i * 2.13)) * 1.15;
      this.ambientPhases[i] = i * 0.67;
    }

    this.ambientGeo = new THREE.BufferGeometry();
    this.ambientGeo.setAttribute("position", new THREE.BufferAttribute(aPos, 3));
    this.ambientGeo.setAttribute("aScale", new THREE.BufferAttribute(aScale, 1));

    this.ambientMat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERTEX,
      fragmentShader: PARTICLE_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uPixelRatio: { value: quality.pixelRatio },
        uSize: { value: quality.isMobile ? 7.5 : 8.5 },
        uColor: { value: this.colorChaos.clone() },
        uOpacity: { value: 0.36 },
      },
    });
    this.group.add(new THREE.Points(this.ambientGeo, this.ambientMat));

    // Orbital & scanning particles around the AI Core
    const oCount = quality.orbitParticles;
    const oPos = new Float32Array(oCount * 3);
    const oScale = new Float32Array(oCount);
    this.orbitRadii = new Float32Array(oCount);
    this.orbitAngles = new Float32Array(oCount);
    this.orbitHeights = new Float32Array(oCount);
    this.orbitSpeeds = new Float32Array(oCount);

    for (let i = 0; i < oCount; i++) {
      this.orbitRadii[i] = 1.45 + (i % 7) * 0.24;
      this.orbitAngles[i] = (i / oCount) * Math.PI * 2;
      this.orbitHeights[i] = Math.sin(i * 1.7) * 0.9;
      this.orbitSpeeds[i] = 0.35 + (i % 5) * 0.14;
      oScale[i] = 0.65 + (i % 4) * 0.32;
    }

    this.orbitGeo = new THREE.BufferGeometry();
    this.orbitGeo.setAttribute("position", new THREE.BufferAttribute(oPos, 3));
    this.orbitGeo.setAttribute("aScale", new THREE.BufferAttribute(oScale, 1));

    this.orbitMat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERTEX,
      fragmentShader: PARTICLE_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uPixelRatio: { value: quality.pixelRatio },
        uSize: { value: quality.isMobile ? 8 : 9.5 },
        uColor: { value: new THREE.Color(0x22d3ee) },
        uOpacity: { value: 0 },
      },
    });
    this.orbitPoints = new THREE.Points(this.orbitGeo, this.orbitMat);
    this.group.add(this.orbitPoints);
  }

  public update(state: SceneState, elapsed: number, aiCenter: THREE.Vector3): void {
    // Ambient field drift
    const aAttr = this.ambientGeo.getAttribute("position") as THREE.BufferAttribute;
    const speed = THREE.MathUtils.lerp(1.1, 0.38, state.particleCalm);
    const amp = THREE.MathUtils.lerp(0.32, 0.12, state.particleCalm);
    for (let i = 0; i < this.ambientPhases.length; i++) {
      const p = this.ambientPhases[i] + elapsed * speed;
      aAttr.setXYZ(
        i,
        this.ambientBase[i * 3] + Math.sin(p) * amp,
        this.ambientBase[i * 3 + 1] + Math.cos(p * 0.8) * amp,
        this.ambientBase[i * 3 + 2]
      );
    }
    aAttr.needsUpdate = true;

    this.ambientMat.uniforms.uColor.value
      .copy(this.colorChaos)
      .lerp(this.colorCalm, state.particleCalm);
    this.ambientMat.uniforms.uOpacity.value =
      (0.32 + state.clarityLift * 0.16) * state.loopFade;

    // Orbital & scanning ring particles
    const orbitOp = state.orbitIntensity * 0.62 * state.loopFade;
    this.orbitMat.uniforms.uOpacity.value = orbitOp;
    this.orbitPoints.visible = orbitOp > 0.015;
    if (this.orbitPoints.visible) {
      const oAttr = this.orbitGeo.getAttribute("position") as THREE.BufferAttribute;
      const expand = state.scanWave > 0.01 ? state.scanWave * 1.45 : 0;
      for (let i = 0; i < this.orbitRadii.length; i++) {
        const angle = this.orbitAngles[i] + elapsed * this.orbitSpeeds[i];
        const r = this.orbitRadii[i] + expand;
        const y =
          this.orbitHeights[i] * Math.cos(elapsed * 0.4 + i * 0.25) * (1 - state.particleCalm * 0.35);
        oAttr.setXYZ(
          i,
          aiCenter.x + Math.cos(angle) * r,
          aiCenter.y + y,
          aiCenter.z + Math.sin(angle) * r * 0.85
        );
      }
      oAttr.needsUpdate = true;
    }
  }

  public dispose(): void {
    this.ambientGeo.dispose();
    this.ambientMat.dispose();
    this.orbitGeo.dispose();
    this.orbitMat.dispose();
  }
}
