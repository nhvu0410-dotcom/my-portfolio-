export type SceneKey =
  | "overload"
  | "lost"
  | "discovery"
  | "automation"
  | "productivity"
  | "reveal";

export type EmailCategory = "priority" | "sales" | "support";

export interface SceneMeta {
  id: number;
  key: SceneKey;
  start: number;
  end: number;
  duration: number;
}

export const TOTAL_DURATION = 34;

export const SCENES: SceneMeta[] = [
  { id: 0, key: "overload", start: 0, end: 6, duration: 6 },
  { id: 1, key: "lost", start: 6, end: 11, duration: 5 },
  { id: 2, key: "discovery", start: 11, end: 16, duration: 5 },
  { id: 3, key: "automation", start: 16, end: 24, duration: 8 },
  { id: 4, key: "productivity", start: 24, end: 30, duration: 6 },
  { id: 5, key: "reveal", start: 30, end: 34, duration: 4 },
];

export interface TimelineSnapshot {
  time: number;
  duration: number;
  progress: number;
  sceneIndex: number;
  sceneKey: SceneKey;
  /** 0..4 workflow stage active inside Scene 04 (AI Automation) */
  automationStep: number;
  /** True during the peak "CUSTOMER LOST" beat in Scene 02 */
  lostCustomerAlert: boolean;
  /** 0..1 opacity factor for subtle HTML overlay captions */
  overlayOpacity: number;
  paused: boolean;
}

export interface QualityProfile {
  isMobile: boolean;
  pixelRatio: number;
  ambientParticles: number;
  orbitParticles: number;
  swarmCount: number;
  enableBloom: boolean;
  bloomStrength: number;
  sphereSegments: number;
}

export function getQualityProfile(width: number): QualityProfile {
  const isMobile =
    width < 720 ||
    (typeof window !== "undefined" &&
      window.matchMedia("(pointer: coarse)").matches);

  if (isMobile) {
    return {
      isMobile: true,
      pixelRatio: Math.min(window.devicePixelRatio || 1, 1.5),
      ambientParticles: 110,
      orbitParticles: 90,
      swarmCount: 14,
      enableBloom: false,
      bloomStrength: 0,
      sphereSegments: 32,
    };
  }

  return {
    isMobile: false,
    pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
    ambientParticles: 320,
    orbitParticles: 240,
    swarmCount: 34,
    enableBloom: true,
    bloomStrength: 0.44,
    sphereSegments: 48,
  };
}

export interface EmailCardSpec {
  id: string;
  sender: string;
  subject: string;
  snippet: string;
  time: string;
  category: EmailCategory;
  isVip?: boolean;
  slotIndex: number;
  column: number;
  row: number;
}

export interface SceneState {
  /** 0..1 subtle red alert pulse driving lights & badges */
  alertPulse: number;
  /** 0..1 chaos motion amplitude */
  chaosAmp: number;
  /** 0..1 swarm card spread/visibility */
  swarmOpacity: number;
  /** 0..1 scan pulse sweeping outward from AI core */
  scanWave: number;
  /** 0..1 calm brightness shift for productivity scene */
  clarityLift: number;
  /** 0..1 workflow beams opacity */
  beamOpacity: number;
  /** 0..1 light rays opacity for final reveal */
  raysOpacity: number;
  /** 0..1 particle orbit intensity */
  orbitIntensity: number;
  /** 0..1 particle chaos vs calm blend */
  particleCalm: number;
  /** 0..1 global fade for seamless loop tail */
  loopFade: number;
  /** Active automation workflow step (0..4) */
  automationStep: number;
  /** True when "CUSTOMER LOST" banner should show */
  lostCustomerAlert: boolean;
}
