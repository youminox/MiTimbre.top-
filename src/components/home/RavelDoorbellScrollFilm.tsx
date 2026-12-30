"use client";

import { useEffect, useRef } from "react";

const SKY_HEX_361 =
  "e4d9d4e4d9d4e5d9d4e5d9d4e5dad4e5dad4e5dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e5d9d4e5d9d4e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d7d2e4d7d1e4d7d1e4d7d1e4d7d1e3d7d1e3d7d1e3d7d1e3d6d1e3d6d0e3d6d0e3d6d0e2d5d0e2d5cfe2d4cfe2d4cfe2d4cee1d3cee1d3cee1d2cee1d2cee1d2cde0d1cde0d1cde0d1cde0d1cde0d1cde0d1cde1d1cde1d1cde1d1cde1d1cde1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d0cde2d0cde1d0cde1d0cde1cfcce0cfcce0cfcbdfcecbdfcecadfcdcadecdc9deccc8deccc8deccc7decbc7dfcbc7dfcbc6e0cbc6e1cbc5e2cbc5e3cbc5e4ccc4e5ccc4e6ccc4e7cdc4e8cdc4e9cdc4eacec4eacec4eacec4ebcec4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebd0c4ecd0c4ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ebd0c4ebcfc4ebcfc4ebcfc4eacec3eacec3eacec3e9cdc2e9cdc2e9cdc1e8ccc1e8ccc1e7cbc0e7cabfe6c9bee3c6bbdcc0b7d2b7b1c5adacb9a3a6ad9aa1a3919d9889998c819580799174718e69698b6064895d62895f658a666b8d7072907b7a938481968d8897968e99a1949aac9b9cb7a29ec2a8a0caaea2cfb1a3d2b3a4d3b4a4d4b5a4d4b4a4d3b4a4d3b4a4d2b3a3d1b3a3cfb2a2ceb0a1ccaf9fcbae9ecaad9dcaac9dc9ac9dc9ac9dc9ad9dcaad9ecaae9fcbafa0cbb0a1ccb1a2ccb2a3cdb2a4cdb3a4cdb3a5cdb4a6cdb4a6cdb4a6cdb4a6cdb4a7ccb4a7ccb3a6cbb3a6cbb3a6cab2a6cab2a6c9b2a6c9b1a5c8b1a5c7b0a5c6b0a5c5afa4c4afa4c3aea4c2aea4c2ada4c1ada5c1aea6c1aea6c1afa7c1afa9c2b0aac3b2abc4b3adc5b5afc7b7b1c9b9b3cbbbb5cdbdb7cfbfb9d1c1bad3c3bcd5c5bed7c6c0d8c8c1dacac3dbcbc4ddcdc5decec7dfcfc8e0d0c9e1d1cae2d2cbe3d2cbe3d3cce4d4cce4d4cde5d4cde5d5cee5d5cee6d5cee6d6cee6d6cfe6d6cfe6d6cfe6d6cfe7d6cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cf";

const TIME_CURVE: [number, number][] = [
  [0, 0],
  [0.5, 0.9],
  [1.4, 4.75],
  [2.1, 5.2],
  [2.9, 6.95],
  [3.6, 7.9],
  [4.2, 10.7],
  [4.6, 11.25],
  [5.25, 14.2],
  [6, 15],
];

const ZOOM_CURVE: [number, number][] = [
  [0, 0.62],
  [8.6, 0.62],
  [10.2, 0.3],
  [11.4, 0.3],
  [13.6, 0.7],
  [15, 0.7],
];

const PAN_CURVE: [number, number][] = [
  [0, 0.6],
  [2, 0.58],
  [4.2, 0.4],
  [5.6, 0.36],
  [7, 0.66],
  [8.6, 0.68],
  [10.2, 0.56],
  [11.4, 0.56],
  [13.6, 0.5],
  [15, 0.5],
];

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function seg(s: number, a: number, b: number): number {
  if (b === a) return s >= b ? 1 : 0;
  return clamp((s - a) / (b - a), 0, 1);
}

function easeOutCubic(k: number): number {
  const r = 1 - k;
  return 1 - r * r * r;
}

function makeMonotoneHermite(pts: [number, number][]) {
  const n = pts.length;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  }
  const m: number[] = new Array(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0;
    } else {
      m[i] = (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
    }
  }

  return (x: number): number => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    const h00 = 2 * t3 - 3 * t2 + 1;
    const h10 = t3 - 2 * t2 + t;
    const h01 = -2 * t3 + 3 * t2;
    const h11 = t3 - t2;
    return h00 * ys[i] + h10 * h * m[i] + h01 * ys[i + 1] + h11 * h * m[i + 1];
  };
}

const sToTime = makeMonotoneHermite(TIME_CURVE);
const tToZoom = makeMonotoneHermite(ZOOM_CURVE);
const tToPan = makeMonotoneHermite(PAN_CURVE);

function getSkyColor(frameIdx: number): string {
  const idx = clamp(Math.round(frameIdx), 0, 360);
  const hex = SKY_HEX_361.slice(idx * 6, idx * 6 + 6);
  return `#${hex || "e4d9d4"}`;
}

function drawDoorbellUnit(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  pulse: number,
  accent: string = "#c8101a",
  bodyColor: string = "#100d0c"
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Subtle shadow
  ctx.fillStyle = "rgba(16, 13, 12, 0.16)";
  ctx.beginPath();
  ctx.roundRect(-48, -94, 108, 200, 32);
  ctx.fill();

  // Chassis
  ctx.fillStyle = bodyColor;
  ctx.strokeStyle = "#ece0d8";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-54, -100, 108, 200, 30);
  ctx.fill();
  ctx.stroke();

  // Upper matte bezel
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  ctx.beginPath();
  ctx.roundRect(-42, -88, 84, 92, 20);
  ctx.fill();

  // Camera lens
  ctx.fillStyle = "#0a2a9c";
  ctx.beginPath();
  ctx.arc(0, -42, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#07133a";
  ctx.beginPath();
  ctx.arc(0, -42, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(236, 224, 216, 0.75)";
  ctx.beginPath();
  ctx.arc(-5, -47, 4, 0, Math.PI * 2);
  ctx.fill();

  // Speaker grille lines
  ctx.fillStyle = "rgba(236,224,216,0.28)";
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.roundRect(i * 11 - 2.5, 4, 5, 14, 2.5);
    ctx.fill();
  }

  // Ring halo ripple on button press
  const haloR = 26 + pulse * 30;
  ctx.strokeStyle = accent;
  ctx.globalAlpha = Math.max(0, (1 - pulse) * 0.65);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 52, haloR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Tactile call button
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(0, 52, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#ece0d8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 52, 12, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawSignalWaves(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radiusBase: number,
  color: string,
  t: number
) {
  ctx.save();
  ctx.strokeStyle = color;
  for (let i = 0; i < 4; i++) {
    const phase = (t * 0.75 + i * 0.25) % 1;
    ctx.globalAlpha = (1 - phase) * 0.55;
    ctx.lineWidth = 5 - phase * 2.5;
    ctx.beginPath();
    ctx.arc(x, y, radiusBase + phase * 210, -Math.PI * 0.35, Math.PI * 0.35);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * 16:9 5-act scroll-scrubbed architectural doorbell & intercom scene adapted from Ravel:
 * - Act 1 (0–3.5s): Warm paper hills, exterior doorbell push and travelling red signal line ("Todo empieza con / un toque.")
 * - Act 2 (3.5–6.2s): Deep cobalt 2K night-vision waves & weatherproof lens ("Cobalto.")
 * - Act 3 (6.2–9.2s): Ochre warm copper dunes with 2-wire cable & local microSD card ("Ámbar.")
 * - Act 4 (9.2–12.2s): Macro close-up of the smart doorbell lens & glowing halo ("¿Quién llama?")
 * - Act 5 (12.2–15.0s): Pullback revealing doorbell, indoor 7" monitor & mobile screen linked by one red thread ("Un solo / hilo.")
 */
function renderDoorbellScene(ctx: CanvasRenderingContext2D, t: number) {
  const W = 1600;
  const H = 900;
  const frameIdx = clamp(Math.round(t * 24), 0, 360);
  const sky = getSkyColor(frameIdx);

  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  const pCobalt = seg(t, 2.2, 4.9) * (1 - seg(t, 5.8, 7.6));
  const pOchre = seg(t, 5.4, 7.2) * (1 - seg(t, 8.6, 10.6));
  const pMacro = seg(t, 8.2, 11.4);
  const pReveal = seg(t, 11.1, 14.3);

  // Subtle architectural grid
  ctx.save();
  ctx.strokeStyle = "rgba(16, 13, 12, 0.045)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const cy = 150 + i * 120;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(W, cy);
    ctx.stroke();
  }
  ctx.restore();

  // Act 1: Cream doorway hills & crimson travelling signal thread
  const hillsAlpha = 1 - seg(t, 4.6, 7.0) * 0.85;
  if (hillsAlpha > 0.02 && pReveal < 0.95) {
    ctx.save();
    ctx.globalAlpha = hillsAlpha * (1 - pReveal * 0.85);
    const shiftX = -t * 110;

    ctx.fillStyle = "#dfd2c9";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 24) {
      const y = 520 + Math.sin((x - shiftX * 0.35) * 0.004) * 58;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#f4eae2";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) {
      const y = 650 + Math.sin((x - shiftX * 0.6) * 0.0048 + 0.9) * 62;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Red signal wire shooting across screen from push button
    const wireProgress = clamp(t / 4.2, 0.14, 1);
    const pulseX = 960 + Math.sin(t * 1.1) * 18;
    const bellY = 515;

    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let x = 0; x <= W * wireProgress; x += 18) {
      const wy =
        bellY +
        Math.sin((x - shiftX * 0.9) * 0.0085) * 34 +
        (x < 920 ? Math.sin(x * 0.025) * 6 : 0);
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();

    drawSignalWaves(ctx, pulseX + 46, bellY + 46, 56, "#c8101a", t);
    drawDoorbellUnit(ctx, pulseX, bellY, 1.32, (t * 0.9) % 1, "#c8101a", "#100d0c");
    ctx.restore();
  }

  // Act 2: Cobalt 2K night-vision acoustic & rainproof waves
  if (pCobalt > 0.01) {
    ctx.save();
    ctx.globalAlpha = pCobalt;
    const waveColors = ["#08217d", "#0a2a9c", "#143cc2", "#1e4de0"];
    waveColors.forEach((col, idx) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 18) {
        const y =
          410 +
          idx * 96 +
          Math.sin(x * 0.0065 - t * 1.3 + idx * 1.1) * (46 - idx * 7) +
          Math.cos(x * 0.011 + idx) * 14;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    });

    // IP65 water beads deflecting cleanly
    ctx.fillStyle = "rgba(236, 224, 216, 0.72)";
    for (let d = 0; d < 14; d++) {
      const dx = 140 + d * 108 + Math.sin(t * 1.8 + d) * 16;
      const dy = 240 + ((d * 83 + t * 130) % 290);
      ctx.beginPath();
      ctx.arc(dx, dy, 5 + (d % 4) * 3, 0, Math.PI * 2);
      ctx.fill();
    }

    drawSignalWaves(ctx, 435, 485, 70, "#ece0d8", t);
    drawDoorbellUnit(ctx, 420, 495, 1.48, (t * 0.8) % 1, "#c8101a", "#0b1433");
    ctx.restore();
  }

  // Act 3: Ochre warm copper dunes — zero subscription local storage & 2-wire power
  if (pOchre > 0.01) {
    ctx.save();
    ctx.globalAlpha = pOchre;
    const duneColors = ["#7a4a00", "#9d6718", "#be8429", "#dfa84d"];
    duneColors.forEach((col, idx) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 22) {
        const y =
          435 + idx * 86 + Math.sin(x * 0.0046 + t * 0.9 + idx * 1.35) * (48 - idx * 6);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
    });

    // Parallel 2-wire copper bus tracks
    ctx.strokeStyle = "#f4d28b";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(0, 610);
    ctx.quadraticCurveTo(W * 0.5, 490, W, 620);
    ctx.stroke();

    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(0, 634);
    ctx.quadraticCurveTo(W * 0.5, 514, W, 644);
    ctx.stroke();

    // Stylized local microSD / storage card silhouette
    const mx = 1090;
    const my = 480 + Math.sin(t * 1.2) * 10;
    ctx.fillStyle = "#100d0c";
    ctx.beginPath();
    ctx.moveTo(mx - 62, my - 72);
    ctx.lineTo(mx + 34, my - 72);
    ctx.lineTo(mx + 62, my - 42);
    ctx.lineTo(mx + 62, my + 78);
    ctx.lineTo(mx - 62, my + 78);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#dfa84d";
    for (let p = 0; p < 5; p++) {
      ctx.fillRect(mx - 44 + p * 18, my - 56, 11, 24);
    }
    ctx.strokeStyle = "#ece0d8";
    ctx.lineWidth = 4;
    ctx.strokeRect(mx - 36, my - 6, 72, 54);
    ctx.restore();
  }

  // Act 4: Macro close-up ("¿Quién llama?")
  if (pMacro > 0.05 && pReveal < 0.92) {
    const k = clamp(pMacro * (1 - pReveal * 0.9), 0, 1);
    ctx.save();
    ctx.globalAlpha = k;
    ctx.fillStyle = "#100d0c";
    ctx.fillRect(0, 0, W, H);

    // Subtle concentric optical glass rings centered slightly left
    const cx = 630;
    const cy = 460;
    for (let r = 420; r >= 80; r -= 68) {
      ctx.strokeStyle = r % 136 === 0 ? "rgba(10,42,156,0.45)" : "rgba(236,224,216,0.08)";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Glowing red doorbell ring pulse
    const pulseR = 130 + ((t * 95) % 120);
    ctx.strokeStyle = "#c8101a";
    ctx.globalAlpha = k * Math.max(0, 1 - (pulseR - 130) / 120) * 0.85;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = k;

    // Deep blue lens core
    ctx.fillStyle = "#0a2a9c";
    ctx.beginPath();
    ctx.arc(cx, cy, 118, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#040d29";
    ctx.beginPath();
    ctx.arc(cx, cy, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(236,224,216,0.85)";
    ctx.beginPath();
    ctx.arc(cx - 26, cy - 26, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Act 5: Connected ecosystem reveal ("Un solo / hilo.")
  if (pReveal > 0.02) {
    ctx.save();
    ctx.globalAlpha = pReveal;
    ctx.fillStyle = "#e7d7cf";
    ctx.fillRect(0, 0, W, H);

    // One continuous red thread connecting doorbell -> 7" monitor -> smartphone
    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(430, 505);
    ctx.bezierCurveTo(560, 390, 680, 620, 800, 505);
    ctx.bezierCurveTo(920, 390, 1040, 620, 1170, 505);
    ctx.stroke();

    // Left: Exterior doorbell
    drawDoorbellUnit(ctx, 430, 505, 1.15, (t * 0.7) % 1, "#c8101a", "#100d0c");

    // Center: Indoor 7" Touch Monitor
    ctx.fillStyle = "#ece0d8";
    ctx.strokeStyle = "#100d0c";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(650, 395, 300, 210, 24);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#0a2a9c";
    ctx.beginPath();
    ctx.roundRect(670, 415, 260, 150, 14);
    ctx.fill();
    ctx.fillStyle = "rgba(236,224,216,0.22)";
    ctx.beginPath();
    ctx.arc(800, 480, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(800, 550, 54, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.arc(800, 583, 7, 0, Math.PI * 2);
    ctx.fill();

    // Right: Smartphone live alert
    ctx.fillStyle = "#100d0c";
    ctx.strokeStyle = "#ece0d8";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(1110, 375, 128, 250, 26);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ece0d8";
    ctx.beginPath();
    ctx.roundRect(1122, 398, 104, 198, 16);
    ctx.fill();
    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.arc(1174, 466, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0a2a9c";
    ctx.beginPath();
    ctx.roundRect(1140, 514, 68, 14, 7);
    ctx.fill();
    ctx.fillStyle = "#100d0c";
    ctx.beginPath();
    ctx.roundRect(1148, 540, 52, 10, 5);
    ctx.fill();

    ctx.restore();
  }
}

export default function RavelDoorbellScrollFilm() {
  const topRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const ballRef = useRef<SVGGElement | null>(null);
  const sRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const topEl = topRef.current;
    if (!canvas || !topEl) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const offscreen = document.createElement("canvas");
    offscreen.width = 1600;
    offscreen.height = 900;
    const octx = offscreen.getContext("2d");
    if (!octx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stageHeight = window.innerHeight;
    let cssW = window.innerWidth;
    let cssH = window.innerHeight;
    let isMobile = window.innerWidth <= 760 || window.innerHeight > window.innerWidth;
    let sCurrent = window.scrollY / Math.max(stageHeight, 1);
    let lastDrawnS = -999;
    let lastTime = performance.now();
    let rafId = 0;

    const overlays = [
      { timings: [-1, -0.5, 0.3, 0.55] },
      { timings: [1.4, 1.65, 2.05, 2.25] },
      { timings: [2.85, 3.1, 3.55, 3.75] },
      { timings: [4.2, 4.32, 4.55, 4.68] },
      { timings: [5.15, 5.5, 9, 10] },
    ];

    function layout() {
      if (!canvas) return;
      cssW = window.innerWidth;
      cssH = window.innerHeight;
      stageHeight = Math.max(cssH, 1);
      isMobile = cssW <= 760 || cssH > cssW;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 2 : 1.5);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      lastDrawnS = -999;
    }

    function updateOverlays(s: number) {
      overlays.forEach((ov, idx) => {
        const el = sRefs.current[idx];
        if (!el) return;
        const [inFrom, inTo, outFrom, outTo] = ov.timings;
        const visible = s >= inFrom && s <= outTo;
        el.style.visibility = visible ? "visible" : "hidden";
        if (!visible) return;

        const lines = el.querySelectorAll<HTMLElement>(".ravel-ln > span");
        lines.forEach((span, n) => {
          const gap = (inTo - inFrom) * 0.18 * n;
          const a = easeOutCubic(seg(s, inFrom + gap, inTo + gap));
          const b = seg(s, outFrom, outTo);
          const ty = ((1 - a) - b * b) * 112;
          span.style.transform = `translate3d(0, ${ty.toFixed(2)}%, 0)`;
        });

        const fades = el.querySelectorAll<HTMLElement>("[data-ravel-fade]");
        fades.forEach((node) => {
          const a = easeOutCubic(seg(s, inFrom, inTo));
          const b = seg(s, outFrom, outTo);
          node.style.opacity = `${(a * (1 - b)).toFixed(3)}`;
        });
      });
    }

    function drawFrame(s: number) {
      if (!ctx || !octx) return;
      const t = reducedMotion
        ? s < 0.9
          ? 0
          : s < 2.5
            ? 5.04
            : s < 4
              ? 7.62
              : s < 5
                ? 11.0
                : 15.0
        : sToTime(clamp(s, 0, 6));

      renderDoorbellScene(octx, t);

      if (!isMobile) {
        const scale = Math.max(cssW / 1600, cssH / 900);
        const dw = 1600 * scale;
        const dh = 900 * scale;
        const dx = (cssW - dw) * 0.5;
        const dy = (cssH - dh) * 0.5;
        ctx.drawImage(offscreen, dx, dy, dw, dh);
      } else {
        const sky = getSkyColor(Math.round(t * 24));
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, cssW, cssH);
        const zoom = tToZoom(t);
        const pan = tToPan(t);
        const dw = cssW / zoom;
        const dh = dw * (900 / 1600);
        const dx = clamp(cssW / 2 - pan * dw, cssW - dw, 0);
        const dy = cssH - dh;
        ctx.drawImage(offscreen, dx, dy, dw, dh);
        const grad = ctx.createLinearGradient(0, dy, 0, dy + dh * 0.13);
        grad.addColorStop(0, sky);
        grad.addColorStop(1, "rgba(236,224,216,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, dy, cssW, dh * 0.13);
      }
    }

    function tick(now: number) {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      const goal = window.scrollY / stageHeight;
      if (reducedMotion) {
        sCurrent = goal;
      } else {
        sCurrent += (goal - sCurrent) * (1 - Math.exp(-dt / 0.1));
        if (Math.abs(goal - sCurrent) < 0.0003) sCurrent = goal;
      }

      if (Math.abs(sCurrent - lastDrawnS) > 0.0001) {
        if (sCurrent <= 7.1) {
          drawFrame(sCurrent);
          updateOverlays(sCurrent);
        }

        // Progress rail & rotating red push-button node
        const p = clamp(sCurrent / 6, 0, 1);
        const railEl = railRef.current;
        if (railEl) {
          railEl.style.opacity = sCurrent > 6.3 ? "0" : "1";
          const railH = Math.max(railEl.clientHeight - 22, 1);
          if (ballRef.current) {
            ballRef.current.style.transform = `translate3d(0, ${(p * railH).toFixed(1)}px, 0) rotate(${(p * 900).toFixed(1)}deg)`;
          }
        }

        // Nav background transition after 6.5 screens
        const nav = document.querySelector<HTMLElement>(".ravel-nav");
        if (nav) {
          nav.classList.toggle("is-solid", sCurrent > 6.5);
        }

        lastDrawnS = sCurrent;
      }

      rafId = requestAnimationFrame(tick);
    }

    layout();
    drawFrame(sCurrent);
    updateOverlays(sCurrent);

    window.addEventListener("resize", layout);
    window.addEventListener("load", layout);
    document.fonts?.ready?.then(layout);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", layout);
      window.removeEventListener("load", layout);
    };
  }, []);

  return (
    <>
      <div className="ravel-rail" ref={railRef} aria-hidden="true">
        <div
          className="mx-auto h-full w-[2px]"
          style={{ backgroundColor: "var(--red)" }}
        />
        <svg
          className="absolute left-[3px] top-0 h-[22px] w-[22px] overflow-visible"
          viewBox="0 0 22 22"
          fill="none"
        >
          <g ref={ballRef} style={{ transformOrigin: "11px 11px" }}>
            <circle cx="11" cy="11" r="10.5" fill="#c8101a" />
            <path d="M5.5 7.5c3.5-2.5 7.5-2.5 11 0" stroke="#7d070d" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M4.5 11c4-2 9-2 13 0" stroke="#7d070d" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M5.5 14.5c3.5 2 7.5 2 11 0" stroke="#7d070d" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M8 4.8c2 4.2 2 8.2 0 12.4" stroke="#7d070d" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M14 4.8c-2 4.2-2 8.2 0 12.4" stroke="#7d070d" strokeWidth="1.2" strokeLinecap="round" />
          </g>
        </svg>
      </div>

      <div id="top" ref={topRef} className="relative" style={{ height: "700svh", backgroundColor: "var(--stage)" }}>
        <div className="stage sticky top-0 overflow-hidden" style={{ height: "100svh" }}>
          <canvas
            id="film"
            ref={canvasRef}
            role="img"
            aria-label="Secuencia interactiva de un timbre inteligente conectado a través de ondas 2K, cable de dos hilos, monitor de siete pulgadas y teléfono móvil"
            className="block h-full w-full"
          />

          {/* s0 */}
          <div
            id="s0"
            ref={(el) => { sRefs.current[0] = el; }}
            className="ravel-say"
            style={{
              left: "var(--pad)",
              top: "14%",
              right: "auto",
            }}
          >
            <h1
              className="ravel-h"
              style={{ fontSize: "clamp(48px, 7.2vw, 132px)" }}
            >
              <span className="ravel-ln"><span>Todo empieza con</span></span>
              <span className="ravel-ln"><span>un toque.</span></span>
            </h1>
            <p className="ravel-sub" style={{ marginTop: "0.9em", maxWidth: "24em" }}>
              <span className="ravel-ln"><span>Timbres inteligentes, videoporteros y acceso conectado.</span></span>
            </p>
          </div>

          {/* s1 */}
          <div
            id="s1"
            ref={(el) => { sRefs.current[1] = el; }}
            className="ravel-say max-md:!left-5 max-md:!right-10 max-md:!top-[92px]"
            style={{ left: "45%", top: "34%" }}
          >
            <h2 className="ravel-big" style={{ color: "var(--cobalt)" }}>
              <span className="ravel-ln"><span>Cobalto.</span></span>
            </h2>
            <p className="ravel-sub max-md:text-[#ece0d8]">
              <span className="ravel-ln"><span>Vídeo 2K nítido bajo lluvia o en plena noche.</span></span>
            </p>
            <a href="#equipos" className="more max-md:!text-[#ece0d8]" data-ravel-fade="">
              Ver sistemas
            </a>
          </div>

          {/* s2 */}
          <div
            id="s2"
            ref={(el) => { sRefs.current[2] = el; }}
            className="ravel-say max-md:!left-5 max-md:!right-10 max-md:!top-[92px]"
            style={{ left: "var(--pad)", top: "13%" }}
          >
            <h2 className="ravel-big" style={{ color: "var(--ochre)" }}>
              <span className="ravel-ln"><span>Ámbar.</span></span>
            </h2>
            <p className="ravel-sub">
              <span className="ravel-ln"><span>Sin cuotas mensuales ni obras en tu puerta.</span></span>
            </p>
          </div>

          {/* s3 */}
          <div
            id="s3"
            ref={(el) => { sRefs.current[3] = el; }}
            className="ravel-say"
            style={{ left: "60%", top: "58%" }}
          >
            <p
              className="font-black text-white"
              style={{
                fontSize: "clamp(34px, 4.6vw, 84px)",
                letterSpacing: "-0.055em",
                lineHeight: 0.9,
              }}
            >
              <span className="ravel-ln"><span>¿Quién llama?</span></span>
            </p>
          </div>

          {/* s4 */}
          <div
            id="s4"
            ref={(el) => { sRefs.current[4] = el; }}
            className="ravel-say"
          >
            <h2
              className="ravel-h absolute flex items-start justify-between max-md:flex-col max-md:gap-0"
              style={{
                left: "var(--pad)",
                right: "calc(var(--pad) + 36px)",
                top: "11%",
                fontSize: "clamp(54px, 11vw, 200px)",
              }}
            >
              <span className="ravel-ln"><span>Un solo</span></span>
              <span className="ravel-ln"><span>hilo.</span></span>
            </h2>
            <p
              className="ravel-sub absolute max-w-[13em] max-md:!bottom-auto max-md:!left-5 max-md:!top-[calc(104px+min(44vw,270px))]"
              style={{ left: "var(--pad)", bottom: "36px", margin: 0 }}
            >
              <span className="ravel-ln"><span>Tu puerta exterior conectada al instante con tu móvil.</span></span>
            </p>
            <a
              href="#selector"
              data-ravel-fade=""
              className="btn absolute max-md:!bottom-auto max-md:!left-5 max-md:!right-auto max-md:!top-[calc(184px+min(44vw,270px))]"
              style={{ right: "calc(var(--pad) + 36px)", bottom: "32px" }}
            >
              Elegir mi timbre
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
