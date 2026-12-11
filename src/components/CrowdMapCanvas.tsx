import { useEffect, useMemo, useRef } from 'react';

export interface CrowdCluster {
  id: number;
  cx: number;
  cy: number;
  label: string;
}

export const CROWD_CLUSTERS: readonly CrowdCluster[] = [
  { id: 0, cx: 84, cy: 52, label: 'North' },
  { id: 1, cx: 204, cy: 62, label: 'East' },
  { id: 2, cx: 142, cy: 98, label: 'Central' },
  { id: 3, cx: 74, cy: 132, label: 'West' },
  { id: 4, cx: 166, cy: 154, label: 'South' },
] as const;

interface CrowdMapCanvasProps {
  litClusters: number[];
  reducedMotion: boolean;
  width?: number;
  height?: number;
}

export function CrowdMapCanvas({
  litClusters,
  reducedMotion,
  width = 288,
  height = 192,
}: CrowdMapCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const brightnessRef = useRef<number[]>([0, 0, 0, 0, 0]);

  const dots = useMemo(() => {
    const pts: Array<{ x: number; y: number; clusterId: number; r: number }> = [];
    for (let row = 0; row < 10; row++) {
      for (let col = 0; col < 17; col++) {
        const x = 24 + col * 15 + (row % 2 === 0 ? 0 : 7);
        const y = 22 + row * 16;
        const dx = (x - 144) / 118;
        const dy = (y - 96) / 78;
        if (dx * dx + dy * dy > 0.95) continue;

        let nearest = 0;
        let bestDist = Infinity;
        for (const c of CROWD_CLUSTERS) {
          const d = Math.hypot(x - c.cx, y - c.cy);
          if (d < bestDist) {
            bestDist = d;
            nearest = c.id;
          }
        }

        pts.push({
          x,
          y,
          clusterId: nearest,
          r: bestDist < 26 ? 2.35 : 1.65,
        });
      }
    }
    return pts;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    let rafId: number | null = null;
    let lastTime = performance.now();

    const render = (now: number) => {
      const dt = Math.min(64, now - lastTime);
      lastTime = now;

      let needsMoreFrames = false;
      for (let c = 0; c < CROWD_CLUSTERS.length; c++) {
        const target = litClusters.includes(c) ? 1 : 0;
        if (reducedMotion) {
          brightnessRef.current[c] = target;
        } else {
          const cur = brightnessRef.current[c] ?? 0;
          const diff = target - cur;
          if (Math.abs(diff) > 0.01) {
            brightnessRef.current[c] = cur + diff * Math.min(1, dt * 0.014);
            needsMoreFrames = true;
          } else {
            brightnessRef.current[c] = target;
          }
        }
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];
        const t = brightnessRef.current[dot.clusterId] ?? 0;
        const radius = 1.35 + (dot.r - 1.35) * t;
        const r = Math.round(255 + (126 - 255) * t);
        const g = Math.round(255 + (217 - 255) * t);
        const b = Math.round(255 + (87 - 255) * t);
        const alpha = 0.2 + 0.72 * t;

        ctx.beginPath();
        ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      ctx.restore();

      if (needsMoreFrames) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [dots, height, litClusters, reducedMotion, width]);

  return (
    <canvas
      ref={canvasRef}
      className="crowd-map-canvas"
      style={{ width: '100%', height: 'auto', aspectRatio: `${width} / ${height}`, display: 'block' }}
      aria-hidden="true"
    />
  );
}
