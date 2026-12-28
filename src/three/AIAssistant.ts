import * as THREE from "three";
import type { QualityProfile, SceneState } from "./types";

const CORE_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec3 vLocalPos;

  void main() {
    vLocalPos = position;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const CORE_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform float uOpacity;

  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec3 vLocalPos;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPos);
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.35);

    float bands = sin(vLocalPos.y * 8.0 - uTime * 2.1 + sin(vLocalPos.x * 5.0 + uTime)) * 0.5 + 0.5;
    float swirl = cos(vLocalPos.z * 7.0 + uTime * 1.4 - vLocalPos.x * 4.5) * 0.5 + 0.5;
    float energy = mix(bands, swirl, 0.45);

    vec3 deepBlue = vec3(0.06, 0.19, 0.58);
    vec3 electricBlue = vec3(0.14, 0.46, 0.96);
    vec3 cyanGlow = vec3(0.16, 0.85, 0.96);

    vec3 baseColor = mix(deepBlue, electricBlue, energy * 0.85);
    baseColor = mix(baseColor, cyanGlow, fresnel * 0.92 + smoothstep(0.72, 1.0, energy) * 0.35);

    vec3 finalColor = baseColor * (0.85 + uIntensity * 0.65);
    gl_FragColor = vec4(finalColor, uOpacity);
  }
`;

const RAYS_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RAYS_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec2 centered = vUv - 0.5;
    float dist = length(centered);
    float angle = atan(centered.y, centered.x);

    float ray = pow(abs(sin(angle * 6.0 + uTime * 0.25)), 6.0) * 0.55 +
                pow(abs(cos(angle * 4.0 - uTime * 0.18)), 4.0) * 0.45;
    float radial = smoothstep(0.5, 0.04, dist);
    float halo = smoothstep(0.48, 0.0, dist) * 0.55;

    float alpha = (ray * radial * 0.5 + halo) * uOpacity;
    vec3 color = mix(vec3(0.14, 0.42, 0.95), vec3(0.14, 0.82, 0.96), radial);
    gl_FragColor = vec4(color, alpha);
  }
`;

export class AIAssistant {
  public readonly group = new THREE.Group();
  public opacity = 0;

  private readonly coreMat: THREE.ShaderMaterial;
  private readonly shellMat: THREE.MeshBasicMaterial;
  private readonly shell: THREE.Mesh;
  private readonly ringA: THREE.Mesh;
  private readonly ringB: THREE.Mesh;
  private readonly ringAMat: THREE.MeshStandardMaterial;
  private readonly ringBMat: THREE.MeshStandardMaterial;
  private readonly shockwave: THREE.Mesh;
  private readonly shockwaveMat: THREE.MeshBasicMaterial;
  private readonly raysMat: THREE.ShaderMaterial;
  private readonly rays: THREE.Mesh;
  private readonly beamGroup = new THREE.Group();
  private readonly beamMats: THREE.LineBasicMaterial[] = [];
  private readonly disposables: Array<{ dispose: () => void }> = [];

  constructor(quality: QualityProfile, beamTargets: THREE.Vector3[]) {
    // Custom shader inner core
    const coreGeo = new THREE.SphereGeometry(
      0.82,
      quality.sphereSegments,
      quality.sphereSegments
    );
    this.coreMat = new THREE.ShaderMaterial({
      vertexShader: CORE_VERTEX,
      fragmentShader: CORE_FRAGMENT,
      transparent: true,
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: 0.7 },
        uOpacity: { value: 0 },
      },
    });
    const coreMesh = new THREE.Mesh(coreGeo, this.coreMat);
    this.group.add(coreMesh);
    this.disposables.push(coreGeo, this.coreMat);

    // Outer geodesic wireframe shell
    const shellGeo = new THREE.IcosahedronGeometry(1.08, 2);
    this.shellMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.shell = new THREE.Mesh(shellGeo, this.shellMat);
    this.group.add(this.shell);
    this.disposables.push(shellGeo, this.shellMat);

    // Precision gyroscopic rings
    const ringAGeo = new THREE.TorusGeometry(1.36, 0.022, 12, 96);
    this.ringAMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x22d3ee,
      emissiveIntensity: 0.85,
      roughness: 0.2,
      metalness: 0.8,
      transparent: true,
      opacity: 0,
    });
    this.ringA = new THREE.Mesh(ringAGeo, this.ringAMat);
    this.ringA.rotation.x = Math.PI * 0.36;
    this.group.add(this.ringA);

    const ringBGeo = new THREE.TorusGeometry(1.58, 0.016, 12, 96);
    this.ringBMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x2563eb,
      emissiveIntensity: 0.75,
      roughness: 0.25,
      metalness: 0.8,
      transparent: true,
      opacity: 0,
    });
    this.ringB = new THREE.Mesh(ringBGeo, this.ringBMat);
    this.ringB.rotation.set(Math.PI * 0.2, Math.PI * 0.35, 0);
    this.group.add(this.ringB);
    this.disposables.push(ringAGeo, this.ringAMat, ringBGeo, this.ringBMat);

    // Expanding scanning shockwave ring
    const waveGeo = new THREE.RingGeometry(0.95, 1.04, 64);
    this.shockwaveMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.shockwave = new THREE.Mesh(waveGeo, this.shockwaveMat);
    this.group.add(this.shockwave);
    this.disposables.push(waveGeo, this.shockwaveMat);

    // Volumetric soft blue light rays (Scene 06 reveal)
    const raysGeo = new THREE.PlaneGeometry(8.6, 8.6);
    this.raysMat = new THREE.ShaderMaterial({
      vertexShader: RAYS_VERTEX,
      fragmentShader: RAYS_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
      },
    });
    this.rays = new THREE.Mesh(raysGeo, this.raysMat);
    this.rays.position.z = -1.2;
    this.group.add(this.rays);
    this.disposables.push(raysGeo, this.raysMat);

    // Workflow connection splines (Scene 04)
    beamTargets.forEach((target, i) => {
      const mid = target.clone().multiplyScalar(0.5);
      mid.z += 0.65;
      mid.y += i % 2 === 0 ? 0.35 : -0.25;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        mid,
        target.clone(),
      ]);
      const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(24));
      const mat = new THREE.LineBasicMaterial({
        color: i % 2 === 0 ? 0x22d3ee : 0x3b82f6,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      this.beamGroup.add(new THREE.Line(geo, mat));
      this.beamMats.push(mat);
      this.disposables.push(geo, mat);
    });
    this.group.add(this.beamGroup);

    this.group.scale.setScalar(0.01);
  }

  public update(state: SceneState, elapsed: number): void {
    const op = this.opacity * state.loopFade;
    this.group.visible = op > 0.015;

    this.coreMat.uniforms.uTime.value = elapsed;
    this.coreMat.uniforms.uIntensity.value = 0.55 + state.orbitIntensity * 0.55;
    this.coreMat.uniforms.uOpacity.value = op;

    this.shellMat.opacity = op * 0.28;
    this.ringAMat.opacity = op * 0.85;
    this.ringBMat.opacity = op * 0.68;

    this.shell.rotation.y = elapsed * 0.22;
    this.shell.rotation.x = Math.sin(elapsed * 0.3) * 0.25;
    this.ringA.rotation.z = elapsed * 0.65;
    this.ringB.rotation.y = -elapsed * 0.5;
    this.ringB.rotation.z = elapsed * 0.28;

    // Scanning pulse wave
    const w = state.scanWave;
    if (w > 0.01 && w < 0.99) {
      this.shockwave.visible = true;
      this.shockwave.scale.setScalar(0.95 + w * 3.8);
      this.shockwaveMat.opacity = (1 - w) * 0.72 * op;
    } else {
      this.shockwave.visible = false;
    }

    // Light rays (final reveal)
    this.raysMat.uniforms.uTime.value = elapsed;
    this.raysMat.uniforms.uOpacity.value = state.raysOpacity * state.loopFade;
    this.rays.visible = state.raysOpacity * state.loopFade > 0.01;

    // Workflow connection beams
    const beamOp = state.beamOpacity * state.loopFade;
    this.beamGroup.visible = beamOp > 0.01;
    for (let i = 0; i < this.beamMats.length; i++) {
      this.beamMats[i].opacity =
        beamOp * (0.45 + 0.35 * Math.sin(elapsed * 4.0 + i * 1.1));
    }
  }

  public dispose(): void {
    this.disposables.forEach((d) => d.dispose());
  }
}
