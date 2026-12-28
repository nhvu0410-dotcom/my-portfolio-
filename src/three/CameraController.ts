import * as THREE from "three";

export interface CameraRigState {
  posX: number;
  posY: number;
  posZ: number;
  lookX: number;
  lookY: number;
  lookZ: number;
  orbitAngle: number;
  orbitWeight: number;
  orbitRadius: number;
  driftAmp: number;
}

export class CameraController {
  public readonly rig: CameraRigState = {
    posX: 0,
    posY: 1.4,
    posZ: 10.6,
    lookX: 0,
    lookY: 0,
    lookZ: 0,
    orbitAngle: 0,
    orbitWeight: 0,
    orbitRadius: 8.4,
    driftAmp: 0.14,
  };

  private pointerX = 0;
  private pointerY = 0;
  private smoothX = 0;
  private smoothY = 0;
  private readonly lookTarget = new THREE.Vector3();

  public setPointer(normX: number, normY: number): void {
    this.pointerX = THREE.MathUtils.clamp(normX, -1, 1);
    this.pointerY = THREE.MathUtils.clamp(normY, -1, 1);
  }

  public reset(): void {
    this.rig.posX = 0;
    this.rig.posY = 1.4;
    this.rig.posZ = 10.6;
    this.rig.lookX = 0;
    this.rig.lookY = 0;
    this.rig.lookZ = 0;
    this.rig.orbitAngle = 0;
    this.rig.orbitWeight = 0;
    this.rig.orbitRadius = 8.4;
    this.rig.driftAmp = 0.14;
  }

  public update(camera: THREE.PerspectiveCamera, elapsed: number, aspect: number): void {
    this.smoothX += (this.pointerX - this.smoothX) * 0.05;
    this.smoothY += (this.pointerY - this.smoothY) * 0.05;

    const zoomOut = aspect < 1.45 ? 1.18 : 1.0;

    const orbitX = Math.sin(this.rig.orbitAngle) * this.rig.orbitRadius;
    const orbitZ = Math.cos(this.rig.orbitAngle) * this.rig.orbitRadius;

    const baseX = THREE.MathUtils.lerp(this.rig.posX, orbitX, this.rig.orbitWeight);
    const baseZ =
      THREE.MathUtils.lerp(this.rig.posZ, orbitZ, this.rig.orbitWeight) * zoomOut;
    const baseY = this.rig.posY;

    const driftX = Math.sin(elapsed * 0.55) * this.rig.driftAmp;
    const driftY = Math.cos(elapsed * 0.42) * this.rig.driftAmp * 0.65;

    camera.position.set(
      baseX + driftX + this.smoothX * 0.42,
      baseY + driftY - this.smoothY * 0.24,
      baseZ
    );

    this.lookTarget.set(
      this.rig.lookX + this.smoothX * 0.12,
      this.rig.lookY - this.smoothY * 0.08,
      this.rig.lookZ
    );
    camera.lookAt(this.lookTarget);
  }
}
