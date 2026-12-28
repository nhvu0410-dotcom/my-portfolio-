import { useEffect, useRef } from "react";
import * as THREE from "three";

export function AmbientField3D() {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: "low-power",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
    camera.position.set(0, 3.8, 12);
    camera.lookAt(0, -0.4, 0);

    // Subtle undulating architectural dot matrix
    const cols = 38;
    const rows = 18;
    const count = cols * rows;
    const positions = new Float32Array(count * 3);
    const baseXZ = new Float32Array(count * 2);

    let ptr = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (c - (cols - 1) / 2) * 0.78;
        const z = (r - (rows - 1) / 2) * 0.78 - 1.5;
        positions[ptr * 3] = x;
        positions[ptr * 3 + 1] = -2.2;
        positions[ptr * 3 + 2] = z;
        baseXZ[ptr * 2] = x;
        baseXZ[ptr * 2 + 1] = z;
        ptr++;
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: 0x1e4fd6,
      size: 0.065,
      transparent: true,
      opacity: 0.24,
      sizeAttenuation: true,
      depthWrite: false,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    const resize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 0.9;
      targetY = (e.clientY / window.innerHeight - 0.5) * 0.45;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let visible = true;
    let rafId = 0;
    let start = performance.now();

    const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;

    const render = (now: number) => {
      if (!visible || document.hidden) {
        rafId = 0;
        return;
      }
      const t = (now - start) * 0.00055;
      curX += (targetX - curX) * 0.04;
      curY += (targetY - curY) * 0.04;

      camera.position.x = curX * 1.1;
      camera.position.y = 3.8 - curY * 0.6;
      camera.lookAt(0, -0.5, 0);

      for (let i = 0; i < count; i++) {
        const x = baseXZ[i * 2];
        const z = baseXZ[i * 2 + 1];
        const wave =
          Math.sin(x * 0.34 + t * 1.4) * 0.32 +
          Math.cos(z * 0.38 + t * 1.1) * 0.28;
        posAttr.setY(i, -2.1 + wave);
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (!rafId && visible && !document.hidden) {
        rafId = requestAnimationFrame(render);
      }
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        if (visible) startLoop();
      },
      { threshold: 0.02 }
    );
    intersectionObserver.observe(container);

    const onVisibility = () => {
      if (!document.hidden) {
        start = performance.now();
        startLoop();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    startLoop();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibility);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="ambient-field" aria-hidden="true" />;
}
