import * as THREE from "three";
import type { EmailCardSpec, EmailCategory, QualityProfile, SceneState } from "./types";

const CATEGORY_COLORS: Record<EmailCategory, number> = {
  priority: 0xf59e0b,
  sales: 0x38bdf8,
  support: 0x22d3ee,
};

const ALERT_RED = new THREE.Color(0xef4444);
const RESOLVED_GREEN = new THREE.Color(0x10b981);
const BASE_BORDER = new THREE.Color(0x3b68b8);

export const EMAIL_SPECS: EmailCardSpec[] = [
  {
    id: "vip",
    sender: "Daniel Brooks",
    subject: "Important customer message",
    snippet: "Hello, I'm interested in your service. Could you provide more information?",
    time: "09:42",
    category: "priority",
    isVip: true,
    slotIndex: 0,
    column: 0,
    row: 0,
  },
  {
    id: "c1",
    sender: "Linh Nguyen",
    subject: "New customer inquiry",
    snippet: "Looking to automate 1,200+ weekly support emails for our team.",
    time: "09:41",
    category: "priority",
    slotIndex: 1,
    column: 0,
    row: 1,
  },
  {
    id: "c2",
    sender: "Marcus Chen",
    subject: "Meeting request",
    snippet: "Can we confirm Thursday at 2 PM to review rollout scope?",
    time: "09:38",
    category: "sales",
    slotIndex: 2,
    column: 1,
    row: 0,
  },
  {
    id: "c3",
    sender: "Sofia Patel",
    subject: "Support request",
    snippet: "Invoices from batch #408 are waiting for approval status.",
    time: "09:35",
    category: "support",
    slotIndex: 3,
    column: 2,
    row: 0,
  },
  {
    id: "c4",
    sender: "David Kim",
    subject: "Unread email",
    snippet: "Need updated API integration pricing before Friday.",
    time: "09:32",
    category: "sales",
    slotIndex: 4,
    column: 1,
    row: 1,
  },
  {
    id: "c5",
    sender: "Emma Laurent",
    subject: "Priority escalation",
    snippet: "VIP client waiting on response regarding annual renewal.",
    time: "09:29",
    category: "priority",
    slotIndex: 5,
    column: 0,
    row: 2,
  },
  {
    id: "c6",
    sender: "Kenji Sato",
    subject: "Support request",
    snippet: "SSO callback redirects users back to the sign-in screen.",
    time: "09:24",
    category: "support",
    slotIndex: 6,
    column: 2,
    row: 1,
  },
  {
    id: "c7",
    sender: "Rachel Moore",
    subject: "New customer inquiry",
    snippet: "Interested in onboarding 40 regional agents next quarter.",
    time: "09:19",
    category: "sales",
    slotIndex: 7,
    column: 1,
    row: 2,
  },
  {
    id: "c8",
    sender: "Minh Tran",
    subject: "Unread email",
    snippet: "Quick question about Vietnamese language reply quality.",
    time: "09:15",
    category: "support",
    slotIndex: 8,
    column: 2,
    row: 2,
  },
];

export interface CardHandle {
  spec: EmailCardSpec;
  group: THREE.Group;
  bodyMat: THREE.MeshPhysicalMaterial;
  faceMat: THREE.MeshBasicMaterial;
  borderMat: THREE.LineBasicMaterial;
  badgeMat: THREE.MeshBasicMaterial;
  chaosPos: THREE.Vector3;
  chaosRot: THREE.Euler;
  organizedPos: THREE.Vector3;
  /** 0 = unread/chaos red, 1 = classified category color, 2 = resolved green */
  statusMode: number;
  baseOpacity: number;
}

export interface ReplyHandle {
  group: THREE.Group;
  faceMat: THREE.MeshBasicMaterial;
  borderMat: THREE.LineBasicMaterial;
  targetPos: THREE.Vector3;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
): void {
  const words = text.split(" ");
  let line = "";
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, y + lineCount * lineHeight);
      line = words[i];
      lineCount++;
      if (lineCount >= maxLines - 1) {
        ctx.fillText(words.slice(i).join(" ").slice(0, 42), x, y + lineCount * lineHeight);
        return;
      }
    } else {
      line = testLine;
    }
  }
  if (line && lineCount < maxLines) {
    ctx.fillText(line, x, y + lineCount * lineHeight);
  }
}

function createEmailTexture(spec: EmailCardSpec): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 290;
  const ctx = canvas.getContext("2d")!;

  // Glass dark-navy panel background
  const grad = ctx.createLinearGradient(0, 0, 512, 290);
  if (spec.isVip) {
    grad.addColorStop(0, "rgba(18, 36, 72, 0.96)");
    grad.addColorStop(1, "rgba(9, 19, 42, 0.96)");
  } else {
    grad.addColorStop(0, "rgba(13, 27, 56, 0.94)");
    grad.addColorStop(1, "rgba(8, 17, 36, 0.94)");
  }

  drawRoundedRect(ctx, 4, 4, 504, 282, 20);
  ctx.fillStyle = grad;
  ctx.fill();

  // Top hairline sheen
  ctx.strokeStyle = spec.isVip ? "rgba(245, 158, 11, 0.65)" : "rgba(96, 165, 250, 0.35)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Left accent bar
  const accentHex =
    spec.category === "priority"
      ? "#f59e0b"
      : spec.category === "sales"
        ? "#38bdf8"
        : "#22d3ee";
  drawRoundedRect(ctx, 20, 26, 6, 238, 3);
  ctx.fillStyle = accentHex;
  ctx.fill();

  // Sender avatar dot
  ctx.beginPath();
  ctx.arc(62, 62, 22, 0, Math.PI * 2);
  ctx.fillStyle = spec.isVip ? "rgba(245, 158, 11, 0.2)" : "rgba(56, 189, 248, 0.16)";
  ctx.fill();
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#eaf2ff";
  ctx.font = "700 20px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(spec.sender[0], 62, 63);

  // Sender name & time
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#e2ecff";
  ctx.font = "600 22px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(spec.sender, 98, 56);

  ctx.fillStyle = "#7e9cc8";
  ctx.font = "500 16px 'JetBrains Mono', monospace";
  ctx.fillText(spec.time, 98, 80);

  // Category pill top-right
  const tagText = spec.isVip
    ? "VIP LEAD"
    : spec.category.toUpperCase();
  ctx.font = "600 14px 'JetBrains Mono', monospace";
  const pillW = ctx.measureText(tagText).width + 24;
  drawRoundedRect(ctx, 488 - pillW, 38, pillW, 30, 8);
  ctx.fillStyle = spec.isVip
    ? "rgba(245, 158, 11, 0.2)"
    : "rgba(34, 211, 238, 0.14)";
  ctx.fill();
  ctx.fillStyle = accentHex;
  ctx.textAlign = "center";
  ctx.fillText(tagText, 488 - pillW / 2, 58);

  // Divider
  ctx.strokeStyle = "rgba(148, 180, 235, 0.16)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(42, 108);
  ctx.lineTo(484, 108);
  ctx.stroke();

  // Subject
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.font = spec.isVip
    ? "700 23px 'Plus Jakarta Sans', system-ui, sans-serif"
    : "700 24px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(spec.subject, 42, 146);

  // Snippet text
  ctx.fillStyle = spec.isVip ? "#dbeafe" : "#9db6dc";
  ctx.font = spec.isVip
    ? "500 21px 'Plus Jakarta Sans', system-ui, sans-serif"
    : "400 19px 'Plus Jakarta Sans', system-ui, sans-serif";
  wrapText(ctx, spec.snippet, 42, 186, 434, 30, spec.isVip ? 3 : 2);

  // Bottom bar shimmer lines
  drawRoundedRect(ctx, 42, 250, 120, 8, 4);
  ctx.fillStyle = "rgba(96, 165, 250, 0.22)";
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function createReplyTexture(title: string, line1: string, line2: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 440;
  canvas.height = 176;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 440, 176);
  grad.addColorStop(0, "rgba(8, 38, 68, 0.95)");
  grad.addColorStop(1, "rgba(6, 22, 46, 0.95)");

  drawRoundedRect(ctx, 4, 4, 432, 168, 16);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = "rgba(34, 211, 238, 0.65)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Header badge
  drawRoundedRect(ctx, 20, 20, 138, 28, 7);
  ctx.fillStyle = "rgba(34, 211, 238, 0.18)";
  ctx.fill();
  ctx.fillStyle = "#67e8f9";
  ctx.font = "600 14px 'JetBrains Mono', monospace";
  ctx.fillText("AI DRAFT READY", 32, 39);

  // Title
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 21px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(title, 20, 82);

  ctx.fillStyle = "#b9e6fa";
  ctx.font = "400 17px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText(line1, 20, 114);
  ctx.fillText(line2, 20, 140);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createLaptopScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#081228";
  ctx.fillRect(0, 0, 512, 320);

  // Top bar
  ctx.fillStyle = "#0e1f42";
  ctx.fillRect(0, 0, 512, 42);
  ctx.fillStyle = "#ef4444";
  drawRoundedRect(ctx, 404, 9, 92, 24, 12);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 14px 'JetBrains Mono', monospace";
  ctx.textAlign = "center";
  ctx.fillText("99+ UNREAD", 450, 26);

  ctx.textAlign = "left";
  ctx.fillStyle = "#7ea4dc";
  ctx.font = "600 15px 'JetBrains Mono', monospace";
  ctx.fillText("INBOX OVERLOAD", 20, 26);

  // Stacked alert bars
  for (let i = 0; i < 6; i++) {
    const y = 62 + i * 38;
    drawRoundedRect(ctx, 20, y, 472, 28, 6);
    ctx.fillStyle = i === 0 ? "rgba(239, 68, 68, 0.2)" : "rgba(56, 120, 210, 0.14)";
    ctx.fill();
    ctx.fillStyle = i < 2 ? "#ef4444" : "#38bdf8";
    ctx.beginPath();
    ctx.arc(38, y + 14, 5, 0, Math.PI * 2);
    ctx.fill();
    drawRoundedRect(ctx, 56, y + 9, 170 + (i % 3) * 55, 9, 4);
    ctx.fillStyle = "rgba(219, 234, 254, 0.45)";
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class EmailCardManager {
  public readonly root = new THREE.Group();
  public readonly cards: CardHandle[] = [];
  public readonly replies: ReplyHandle[] = [];
  public readonly workstation = new THREE.Group();
  public readonly dashboard = new THREE.Group();
  public readonly swarmMesh: THREE.InstancedMesh;

  public dashboardOpacity = 0;
  public workstationOpacity = 1;

  private readonly disposables: Array<{ dispose: () => void }> = [];
  private readonly swarmSeeds: Array<{
    pos: THREE.Vector3;
    rot: THREE.Euler;
    phase: number;
    speed: number;
    scale: number;
  }> = [];
  private readonly dummy = new THREE.Object3D();
  private readonly swarmMat: THREE.MeshStandardMaterial;
  private readonly dashboardLineMat: THREE.LineBasicMaterial;
  private readonly dashboardPlateMat: THREE.MeshBasicMaterial;
  private readonly workstationMat: THREE.MeshStandardMaterial;
  private readonly workstationScreenMat: THREE.MeshBasicMaterial;
  private readonly tmpColor = new THREE.Color();

  constructor(quality: QualityProfile) {
    const cardGeo = new THREE.PlaneGeometry(2.15, 1.22);
    const bodyGeo = new THREE.BoxGeometry(2.18, 1.25, 0.04);
    const borderGeo = new THREE.EdgesGeometry(bodyGeo);
    const badgeGeo = new THREE.SphereGeometry(0.048, 12, 12);
    this.disposables.push(cardGeo, bodyGeo, borderGeo, badgeGeo);

    // Organized dashboard column positions (3 cols x 3 rows)
    const colX = [-2.55, 0, 2.55];
    const rowY = [1.45, 0.0, -1.45];

    EMAIL_SPECS.forEach((spec, idx) => {
      const group = new THREE.Group();
      const tex = createEmailTexture(spec);
      this.disposables.push(tex);

      const bodyMat = new THREE.MeshPhysicalMaterial({
        color: 0x0b1630,
        roughness: 0.25,
        metalness: 0.2,
        transparent: true,
        opacity: 0,
      });
      const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
      bodyMesh.position.z = -0.025;
      group.add(bodyMesh);
      this.disposables.push(bodyMat);

      const faceMat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0,
      });
      const faceMesh = new THREE.Mesh(cardGeo, faceMat);
      faceMesh.position.z = 0.005;
      group.add(faceMesh);
      this.disposables.push(faceMat);

      const borderMat = new THREE.LineBasicMaterial({
        color: BASE_BORDER.clone(),
        transparent: true,
        opacity: 0,
      });
      const border = new THREE.LineSegments(borderGeo, borderMat);
      group.add(border);
      this.disposables.push(borderMat);

      // Corner notification LED indicator (red -> category -> green)
      const badgeMat = new THREE.MeshBasicMaterial({
        color: ALERT_RED.clone(),
        transparent: true,
        opacity: 0,
      });
      const badge = new THREE.Mesh(badgeGeo, badgeMat);
      badge.position.set(1.01, 0.56, 0.045);
      group.add(badge);
      this.disposables.push(badgeMat);

      // Deterministic chaotic positions framing the central workstation
      const angle = (idx / EMAIL_SPECS.length) * Math.PI * 2 + 0.35;
      const radius = spec.isVip ? 0.6 : 2.35 + (idx % 3) * 0.72;
      const chaosPos = spec.isVip
        ? new THREE.Vector3(-0.2, 0.45, 1.35)
        : new THREE.Vector3(
            Math.cos(angle) * radius * 1.35,
            Math.sin(angle) * radius * 0.62 + (idx % 2 === 0 ? 0.4 : -0.3),
            ((idx % 4) - 1.5) * 0.85
          );
      const chaosRot = spec.isVip
        ? new THREE.Euler(-0.04, 0.08, -0.02)
        : new THREE.Euler(
            Math.sin(idx * 1.7) * 0.16,
            Math.cos(idx * 1.3) * 0.24,
            Math.sin(idx * 2.1) * 0.09
          );

      const organizedPos = new THREE.Vector3(
        colX[spec.column],
        rowY[spec.row],
        -0.55
      );

      this.root.add(group);
      this.cards.push({
        spec,
        group,
        bodyMat,
        faceMat,
        borderMat,
        badgeMat,
        chaosPos,
        chaosRot,
        organizedPos,
        statusMode: 0,
        baseOpacity: 0,
      });
    });

    // 3 AI Suggested Reply Cards (emerge from core in Scene 04)
    const replySpecs = [
      {
        title: "VIP Lead Response",
        l1: "Shared pricing, case study & booking link.",
        l2: "Ready to send in 1 click.",
        target: new THREE.Vector3(-2.55, 2.56, -0.35),
      },
      {
        title: "Demo Confirmation",
        l1: "Proposed Thursday 2:00 PM with agenda.",
        l2: "Calendar invite drafted.",
        target: new THREE.Vector3(0, 2.56, -0.35),
      },
      {
        title: "Support Resolution",
        l1: "Attached batch #408 status & timeline.",
        l2: "Ticket auto-tagged Priority.",
        target: new THREE.Vector3(2.55, 2.56, -0.35),
      },
    ];
    const replyGeo = new THREE.PlaneGeometry(1.78, 0.72);
    const replyBorderGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.8, 0.74, 0.02));
    this.disposables.push(replyGeo, replyBorderGeo);

    replySpecs.forEach((r) => {
      const group = new THREE.Group();
      const tex = createReplyTexture(r.title, r.l1, r.l2);
      this.disposables.push(tex);
      const faceMat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0,
      });
      const borderMat = new THREE.LineBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0,
      });
      group.add(new THREE.Mesh(replyGeo, faceMat));
      group.add(new THREE.LineSegments(replyBorderGeo, borderMat));
      group.scale.setScalar(0.01);
      this.root.add(group);
      this.disposables.push(faceMat, borderMat);
      this.replies.push({
        group,
        faceMat,
        borderMat,
        targetPos: r.target,
      });
    });

    // Simplified futuristic 3D laptop workstation (Scene 01–02)
    this.workstationMat = new THREE.MeshStandardMaterial({
      color: 0x101d38,
      metalness: 0.72,
      roughness: 0.26,
      transparent: true,
      opacity: 1,
    });
    const baseGeo = new THREE.BoxGeometry(3.3, 0.08, 2.1);
    const baseMesh = new THREE.Mesh(baseGeo, this.workstationMat);
    baseMesh.position.set(0, -1.9, 0.2);
    this.workstation.add(baseMesh);

    const lidGeo = new THREE.BoxGeometry(3.3, 2.02, 0.07);
    const lidMesh = new THREE.Mesh(lidGeo, this.workstationMat);
    lidMesh.position.set(0, -0.92, -0.78);
    lidMesh.rotation.x = -0.18;
    this.workstation.add(lidMesh);

    const screenTex = createLaptopScreenTexture();
    const screenGeo = new THREE.PlaneGeometry(3.02, 1.78);
    this.workstationScreenMat = new THREE.MeshBasicMaterial({
      map: screenTex,
      transparent: true,
      opacity: 0.92,
    });
    const screenMesh = new THREE.Mesh(screenGeo, this.workstationScreenMat);
    screenMesh.position.set(0, -0.92, -0.735);
    screenMesh.rotation.x = -0.18;
    this.workstation.add(screenMesh);

    const lidEdges = new THREE.EdgesGeometry(lidGeo);
    const lidEdgeMat = new THREE.LineBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.5,
    });
    const lidWire = new THREE.LineSegments(lidEdges, lidEdgeMat);
    lidWire.position.copy(lidMesh.position);
    lidWire.rotation.copy(lidMesh.rotation);
    this.workstation.add(lidWire);

    this.disposables.push(
      baseGeo,
      lidGeo,
      screenTex,
      screenGeo,
      lidEdges,
      lidEdgeMat,
      this.workstationMat,
      this.workstationScreenMat
    );
    this.root.add(this.workstation);

    // Organized Dashboard Grid Frame (Scene 04–05)
    this.dashboardPlateMat = new THREE.MeshBasicMaterial({
      color: 0x0c2146,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.dashboardLineMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
    });
    const frameGeo = new THREE.BoxGeometry(8.2, 5.55, 0.04);
    const frameEdge = new THREE.EdgesGeometry(frameGeo);
    const plate = new THREE.Mesh(frameGeo, this.dashboardPlateMat);
    plate.position.set(0, 0.42, -0.82);
    this.dashboard.add(plate);
    const wire = new THREE.LineSegments(frameEdge, this.dashboardLineMat);
    wire.position.set(0, 0.42, -0.8);
    this.dashboard.add(wire);

    const divGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-1.275, -2.25, -0.78),
      new THREE.Vector3(-1.275, 3.08, -0.78),
      new THREE.Vector3(1.275, -2.25, -0.78),
      new THREE.Vector3(1.275, 3.08, -0.78),
    ]);
    this.dashboard.add(new THREE.LineSegments(divGeo, this.dashboardLineMat));
    this.disposables.push(
      frameGeo,
      frameEdge,
      divGeo,
      this.dashboardPlateMat,
      this.dashboardLineMat
    );
    this.root.add(this.dashboard);

    // InstancedMesh mini floating email swarm for depth & overload
    const miniGeo = new THREE.BoxGeometry(0.68, 0.42, 0.02);
    this.swarmMat = new THREE.MeshStandardMaterial({
      color: 0x1e3a8a,
      emissive: 0x0e2a66,
      emissiveIntensity: 0.45,
      roughness: 0.35,
      metalness: 0.45,
      transparent: true,
      opacity: 0,
    });
    this.swarmMesh = new THREE.InstancedMesh(
      miniGeo,
      this.swarmMat,
      quality.swarmCount
    );
    this.disposables.push(miniGeo, this.swarmMat);

    for (let i = 0; i < quality.swarmCount; i++) {
      const a = i * 2.39996;
      const r = 3.2 + (i % 5) * 0.85;
      this.swarmSeeds.push({
        pos: new THREE.Vector3(
          Math.cos(a) * r * 1.4,
          ((i % 7) - 3) * 0.82,
          -1.8 - (i % 6) * 0.9
        ),
        rot: new THREE.Euler(
          Math.sin(i * 1.3) * 0.5,
          Math.cos(i * 1.1) * 0.6,
          Math.sin(i * 2.7) * 0.35
        ),
        phase: i * 0.71,
        speed: 0.5 + (i % 4) * 0.25,
        scale: 0.65 + (i % 3) * 0.22,
      });
    }
    this.root.add(this.swarmMesh);
  }

  public getVipCard(): CardHandle {
    return this.cards[0];
  }

  public update(state: SceneState, elapsed: number): void {
    const fade = state.loopFade;

    // Workstation opacity
    this.workstationMat.opacity = this.workstationOpacity * fade;
    this.workstationScreenMat.opacity = this.workstationOpacity * 0.92 * fade;
    this.workstation.visible = this.workstationOpacity > 0.01;

    // Dashboard frame opacity
    this.dashboardPlateMat.opacity = this.dashboardOpacity * 0.22 * fade;
    this.dashboardLineMat.opacity = this.dashboardOpacity * 0.42 * fade;
    this.dashboard.visible = this.dashboardOpacity > 0.01;

    // Update each card's subtle float & status indicator color
    const alertPulse = 0.55 + 0.45 * Math.sin(elapsed * 7.2);
    for (let i = 0; i < this.cards.length; i++) {
      const c = this.cards[i];
      const op = c.baseOpacity * fade;
      c.bodyMat.opacity = op * 0.9;
      c.faceMat.opacity = op;
      c.borderMat.opacity = op * (c.statusMode > 0.5 ? 0.85 : 0.65);
      c.badgeMat.opacity = op * (c.statusMode < 0.5 ? alertPulse : 1);
      c.group.visible = op > 0.015;

      const catHex = CATEGORY_COLORS[c.spec.category];
      if (c.statusMode <= 1) {
        this.tmpColor.copy(ALERT_RED).lerp(new THREE.Color(catHex), c.statusMode);
        c.badgeMat.color.copy(this.tmpColor);
        c.borderMat.color
          .copy(c.statusMode < 0.2 ? ALERT_RED : BASE_BORDER)
          .lerp(new THREE.Color(catHex), c.statusMode);
      } else {
        const t = c.statusMode - 1;
        this.tmpColor.setHex(catHex).lerp(RESOLVED_GREEN, t);
        c.badgeMat.color.copy(this.tmpColor);
        c.borderMat.color.copy(this.tmpColor);
      }

      // Subtle chaotic micro-oscillation during Scenes 01–02
      if (state.chaosAmp > 0.001) {
        c.group.position.x +=
          Math.sin(elapsed * 1.9 + i * 1.7) * 0.08 * state.chaosAmp;
        c.group.position.y +=
          Math.cos(elapsed * 1.5 + i * 1.3) * 0.07 * state.chaosAmp;
      }
    }

    // Update InstancedMesh swarm
    const swarmOp = state.swarmOpacity * fade;
    this.swarmMat.opacity = swarmOp * 0.52;
    this.swarmMesh.visible = swarmOp > 0.015;
    if (this.swarmMesh.visible) {
      for (let i = 0; i < this.swarmSeeds.length; i++) {
        const s = this.swarmSeeds[i];
        const drift = elapsed * s.speed + s.phase;
        this.dummy.position.set(
          s.pos.x + Math.sin(drift) * 0.48 * (0.3 + state.chaosAmp),
          s.pos.y + Math.cos(drift * 0.85) * 0.36 * (0.3 + state.chaosAmp),
          s.pos.z + Math.sin(drift * 0.6) * 0.3
        );
        this.dummy.rotation.set(
          s.rot.x + Math.sin(drift * 0.5) * 0.16,
          s.rot.y + Math.cos(drift * 0.4) * 0.22,
          s.rot.z
        );
        this.dummy.scale.setScalar(s.scale * (0.4 + swarmOp * 0.6));
        this.dummy.updateMatrix();
        this.swarmMesh.setMatrixAt(i, this.dummy.matrix);
      }
      this.swarmMesh.instanceMatrix.needsUpdate = true;
    }

    // Ensure reply cards respect loop fade
    for (let i = 0; i < this.replies.length; i++) {
      const r = this.replies[i];
      r.group.visible = r.faceMat.opacity * fade > 0.015;
    }
  }

  public dispose(): void {
    this.disposables.forEach((d) => d.dispose());
  }
}
