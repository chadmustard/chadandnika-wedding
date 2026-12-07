'use client';

import { useEffect, useRef } from 'react';
import { BAJA, CABO, EAST_NA, MAINLAND, PACIFIC_NORTH, RIDGE, type Pt } from './coastline';

/*
 * The save-the-date hero: "Save the Date" over 11 · 11 · 27, with an animated
 * North America / Baja coastline on a canvas and a beacon at Cabo.
 *
 * A straight port of docs/design/save-the-date-11-11-27.html (see DESIGN.md).
 * The markup, constants and drawing code match the design file; the only
 * changes are React wiring and cleanup on unmount. Styles live in
 * src/app/save-the-date/save-the-date.css.
 */

const BASE_ALPHA = 0.45;
const OUTER_ALPHA = 0.25;
const SPEED = 1;
const ENABLE_MOTION = true;

export function SaveTheDate() {
  const stageRef = useRef<HTMLHeadingElement>(null);
  const trackRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Scale the one-line date down so it never wraps (desktop / landscape).
  useEffect(() => {
    const dateStage = stageRef.current;
    const dateTrack = trackRef.current;
    if (!dateStage || !dateTrack) return;
    let active = true;

    function fitDateTrack() {
      if (!active || !dateStage || !dateTrack) return;
      const available = Math.max(240, dateStage.clientWidth - 16);
      const natural = dateTrack.scrollWidth;
      if (natural <= 0) return;
      const fitScale = Math.min(1, available / natural);
      dateTrack.style.transform = 'scale(' + fitScale.toFixed(4) + ')';
    }

    window.addEventListener('resize', fitDateTrack);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(fitDateTrack);
    }
    fitDateTrack();

    return () => {
      active = false;
      window.removeEventListener('resize', fitDateTrack);
    };
  }, []);

  // Coastline canvas.
  useEffect(() => {
    const canvasEl = canvasRef.current;
    const context = canvasEl?.getContext('2d');
    if (!canvasEl || !context) return;
    const canvas: HTMLCanvasElement = canvasEl;
    const ctx: CanvasRenderingContext2D = context;

    const reducedMotion =
      !ENABLE_MOTION || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;
    let frame = 0;

    const particles = Array.from({ length: 48 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.6 + Math.random() * 1.4,
      vy: -0.00004 - Math.random() * 0.00009,
      vx: (Math.random() - 0.5) * 0.00005,
      alpha: 0.1 + Math.random() * 0.34,
      hue: Math.random() > 0.35 ? '240, 232, 212' : '214, 176, 102',
    }));

    function resizeCanvas() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reducedMotion) render(0);
    }

    function onPointerMove(e: PointerEvent) {
      targetX = (e.clientX / width - 0.5) * 26;
      targetY = (e.clientY / height - 0.5) * 18;
    }

    window.addEventListener('resize', resizeCanvas);
    if (!reducedMotion) {
      window.addEventListener('pointermove', onPointerMove);
    }

    function traceSmoothPath(pts: Pt[]) {
      if (pts.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length - 1; i++) {
        const xc = (pts[i].x + pts[i + 1].x) * 0.5;
        const yc = (pts[i].y + pts[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
      }
      const last = pts[pts.length - 1];
      ctx.lineTo(last.x, last.y);
    }

    function drawAnimatedTrace(
      pts: Pt[],
      t: number,
      color: string,
      widthPx: number,
      dashPattern: number[],
      speedFactor: number,
    ) {
      traceSmoothPath(pts);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = widthPx;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.setLineDash(dashPattern);
      ctx.lineDashOffset = -t * speedFactor;
      ctx.stroke();
      ctx.restore();
    }

    function render(now: number) {
      const t = reducedMotion ? 0 : now * 0.001 * SPEED;
      if (!reducedMotion) {
        mouseX += (targetX - mouseX) * 0.035;
        mouseY += (targetY - mouseY) * 0.035;
      }

      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (!reducedMotion) {
          p.x = (p.x + p.vx + 1) % 1;
          p.y = (p.y + p.vy + 1) % 1;
        }
        const shimmer = 0.65 + 0.35 * Math.sin(t * 1.4 + p.x * 12);
        ctx.fillStyle = `rgba(${p.hue}, ${(p.alpha * shimmer).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x * width, p.y * height, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      const isPortrait = width < height;
      const driftX = reducedMotion
        ? 0
        : Math.sin(t * 0.14) * (isPortrait ? 8 : 14) - mouseX * (isPortrait ? 0.5 : 1);
      const driftY = reducedMotion
        ? 0
        : Math.cos(t * 0.11) * (isPortrait ? 7 : 10) - mouseY * (isPortrait ? 0.5 : 1);

      if (isPortrait) {
        // Mobile portrait: zoom tightly onto the Baja Peninsula with Cabo anchored in lower-right
        const mobileScale = Math.max(width / 370, height / 680);
        const tilt = 0.06 + (reducedMotion ? 0 : Math.sin(t * 0.08) * 0.012);
        ctx.translate(width * 0.78 + driftX, height * 0.77 + driftY);
        ctx.rotate(tilt);
        ctx.scale(mobileScale, mobileScale);
        ctx.translate(-CABO.x, -CABO.y);
      } else {
        // Desktop: seamless North America coastline framing
        const desktopScale = Math.max(width / 1080, height / 760) * 1.12;
        const tilt = -0.21 + (reducedMotion ? 0 : Math.sin(t * 0.08) * 0.015);
        ctx.translate(width * 0.56 + driftX, height * 0.52 + driftY);
        ctx.rotate(tilt);
        ctx.scale(desktopScale, desktopScale);
        ctx.translate(-520, -370);
      }

      ctx.save();
      ctx.translate(-10, 8);
      drawAnimatedTrace(BAJA, t, 'rgba(118, 110, 96, 0.3)', 1.1, [8, 18, 28, 12], 8);
      drawAnimatedTrace(PACIFIC_NORTH, t, 'rgba(118, 110, 96, 0.24)', 1.0, [8, 22], -7);
      drawAnimatedTrace(RIDGE, t, 'rgba(118, 110, 96, 0.24)', 1.0, [4, 16], -6);
      ctx.restore();

      ctx.save();
      ctx.translate(5, -4);
      drawAnimatedTrace(BAJA, t, `rgba(214, 176, 102, ${(BASE_ALPHA * 0.6).toFixed(2)})`, 1.15, [42, 26, 12, 34], 11);
      drawAnimatedTrace(MAINLAND, t, `rgba(204, 168, 98, ${(OUTER_ALPHA * 0.75).toFixed(2)})`, 1.0, [30, 42], 7);
      ctx.restore();

      drawAnimatedTrace(BAJA, t, `rgba(242, 234, 216, ${BASE_ALPHA})`, 1.65, [110, 48, 34, 62], 18);
      drawAnimatedTrace(PACIFIC_NORTH, t, `rgba(242, 234, 216, ${(BASE_ALPHA * 0.72).toFixed(2)})`, 1.35, [80, 44, 24, 58], -13);
      drawAnimatedTrace(MAINLAND, t, `rgba(204, 168, 98, ${OUTER_ALPHA})`, 1.15, [64, 54, 18, 70], 12);
      if (!isPortrait) {
        drawAnimatedTrace(EAST_NA, t, `rgba(142, 134, 118, ${(OUTER_ALPHA * 0.72).toFixed(2)})`, 0.9, [24, 52, 10, 68], -9);
      }
      drawAnimatedTrace(BAJA, t, 'rgba(242, 234, 216, 0.72)', 2.0, [36, 780], 46);

      const emberPulse = 0.5 + 0.5 * Math.sin(t * 1.45);
      const glowRadius = (isPortrait ? 24 : 18) + emberPulse * 24;
      const grad = ctx.createRadialGradient(CABO.x, CABO.y, 0, CABO.x, CABO.y, glowRadius);
      grad.addColorStop(0, `rgba(242, 234, 216, ${(0.62 + emberPulse * 0.35).toFixed(2)})`);
      grad.addColorStop(0.45, 'rgba(214, 176, 102, 0.28)');
      grad.addColorStop(1, 'rgba(5, 5, 6, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(CABO.x, CABO.y, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(242, 234, 216, ${(0.75 + emberPulse * 0.25).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(CABO.x, CABO.y, isPortrait ? 2.6 : 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      if (!reducedMotion) {
        frame = requestAnimationFrame(render);
      }
    }

    resizeCanvas();
    if (!reducedMotion) {
      frame = requestAnimationFrame(render);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <main className="stage" aria-label="Save the date for 11 11 27">
      <canvas id="coastline-canvas" ref={canvasRef} aria-hidden="true" />

      <section className="centerpiece">
        <p className="kicker">Save the Date</p>
        <h1
          className="date-stage"
          id="date-stage"
          ref={stageRef}
          aria-label="November 11, 2027 — 11 11 27"
        >
          <span className="date-track" id="date-track" ref={trackRef}>
            <span className="date-part">11</span>
            <span className="date-dot" aria-hidden="true">
              ·
            </span>
            <span className="date-part">11</span>
            <span className="date-dot" aria-hidden="true">
              ·
            </span>
            <span className="date-part">27</span>
          </span>
        </h1>
      </section>
    </main>
  );
}
