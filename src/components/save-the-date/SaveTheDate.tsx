'use client';

import { useEffect, useRef } from 'react';
import { BAJA, CABO, EAST_NA, MAINLAND, PACIFIC_NORTH, RIDGE, type Pt } from './coastline';
import { applyFrame, drawRevealMap, type MapFrame } from './revealMap';

/*
 * The save-the-date hero: "Save the Date" over 11 · 11 · 27, with an animated
 * North America / Baja coastline on a canvas and a beacon at Cabo. Guests
 * can scratch the dark page away (finger or mouse) to reveal a painted map
 * underneath that names Baja California and Cabo San Lucas; a hint swipe
 * shows them how after a few seconds.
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

/** Scratch-off tuning. */
const MASK_SCALE = 0.25; // the scratch mask is kept at a quarter of CSS-pixel size
const REVEAL_AT = 0.36; // once this share is scratched, the rest fades in
const HINT_DELAY_MS = 2600; // hint swipe starts this long after load
const HINT_SWIPE_MS = 1500;

export function SaveTheDate() {
  const stageRef = useRef<HTMLHeadingElement>(null);
  const trackRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const fingerRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLParagraphElement>(null);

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
    const stageEl = mainRef.current;
    const finger = fingerRef.current;
    const caption = captionRef.current;
    if (!canvasEl || !context || !stageEl || !finger || !caption) return;
    const canvas: HTMLCanvasElement = canvasEl;
    const ctx: CanvasRenderingContext2D = context;
    const stage: HTMLElement = stageEl;
    const fingerEl: HTMLDivElement = finger;
    const captionEl: HTMLParagraphElement = caption;

    // Scratch-off: `mask` records where the guest has scratched (screen space,
    // low resolution); the map is painted on `reveal` and cut to the mask.
    const mask = document.createElement('canvas');
    const maskCtx = mask.getContext('2d', { willReadFrequently: true })!;
    const reveal = document.createElement('canvas');
    const revealCtx = reveal.getContext('2d')!;
    const styles = getComputedStyle(stage);
    const fonts = {
      display: styles.getPropertyValue('--display-font').trim() || 'Parisienne, Georgia, cursive',
      body: styles.getPropertyValue('--body-font').trim() || 'Spectral, Georgia, serif',
    };
    let scratched = false; // anything on the mask yet
    let interacted = false; // the guest has scratched (not just the hint)
    let pointerDown = false;
    let lastPoint: { x: number; y: number } | null = null;
    let finish = 0; // 0..1 fade-in of the whole map once enough is scratched
    let finishing = false;
    let lastCoverageCheck = 0;
    let hintStart = -1;
    let hintDone = false;
    const loadedAt = performance.now();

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
      reveal.width = width * dpr;
      reveal.height = height * dpr;
      revealCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Keep what was already scratched, stretched to the new size.
      const old = scratched && mask.width > 0 ? maskCtx.getImageData(0, 0, mask.width, mask.height) : null;
      const oldW = mask.width;
      const oldH = mask.height;
      mask.width = Math.max(1, Math.ceil(width * MASK_SCALE));
      mask.height = Math.max(1, Math.ceil(height * MASK_SCALE));
      if (old) {
        const tmp = document.createElement('canvas');
        tmp.width = oldW;
        tmp.height = oldH;
        tmp.getContext('2d')!.putImageData(old, 0, 0);
        maskCtx.drawImage(tmp, 0, 0, mask.width, mask.height);
      }
      if (reducedMotion) render(0);
    }

    /** Finger-sized brush, a little bigger on large screens. */
    function brushRadius() {
      return Math.max(38, Math.min(72, Math.min(width, height) * 0.085));
    }

    /** Scratch a stroke from `a` to `b` (CSS pixels) into the mask. */
    function scratch(a: { x: number; y: number }, b: { x: number; y: number }) {
      const r = brushRadius() * MASK_SCALE;
      maskCtx.save();
      maskCtx.scale(MASK_SCALE, MASK_SCALE);
      maskCtx.lineCap = 'round';
      maskCtx.lineJoin = 'round';
      maskCtx.strokeStyle = '#000';
      maskCtx.fillStyle = '#000';
      // A soft edge, like a scratched-off coating.
      maskCtx.shadowColor = '#000';
      maskCtx.shadowBlur = r * 0.35;
      maskCtx.lineWidth = ((r * 2) / MASK_SCALE) * 0.9;
      maskCtx.beginPath();
      maskCtx.moveTo(a.x, a.y);
      maskCtx.lineTo(b.x + 0.01, b.y);
      maskCtx.stroke();
      maskCtx.restore();
      scratched = true;
    }

    /** Share of the screen scratched so far (sampled from the mask). */
    function coverage() {
      const data = maskCtx.getImageData(0, 0, mask.width, mask.height).data;
      let hit = 0;
      let total = 0;
      for (let i = 3; i < data.length; i += 4 * 3) {
        total++;
        if (data[i] > 128) hit++;
      }
      return total ? hit / total : 0;
    }

    function maybeFinish(now: number) {
      if (finishing || now - lastCoverageCheck < 200) return;
      lastCoverageCheck = now;
      if (coverage() >= REVEAL_AT) {
        finishing = true;
        stage.classList.add('is-revealed');
      }
    }

    function dismissHint() {
      if (!interacted) {
        interacted = true;
        stage.classList.add('has-scratched');
      }
    }

    function onPointerMove(e: PointerEvent) {
      targetX = (e.clientX / width - 0.5) * 26;
      targetY = (e.clientY / height - 0.5) * 18;
    }

    // A mouse scratches just by moving over the page (only where the device
    // really has one); touch and pen scratch while pressed.
    const hoverScratch = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    function onScratchMove(e: PointerEvent) {
      if (!pointerDown && !(hoverScratch && e.pointerType === 'mouse')) return;
      const p = { x: e.clientX, y: e.clientY };
      scratch(lastPoint ?? p, p);
      lastPoint = p;
      dismissHint();
      stage.classList.add('is-scratching');
      maybeFinish(performance.now());
      if (reducedMotion) render(0);
    }

    function onScratchDown(e: PointerEvent) {
      pointerDown = true;
      lastPoint = null;
      onScratchMove(e);
    }

    function onScratchUp() {
      pointerDown = false;
      lastPoint = null;
      lastCoverageCheck = 0;
      maybeFinish(performance.now());
      if (reducedMotion) render(0);
    }

    function onScratchLeave(e: PointerEvent) {
      if (e.pointerType === 'mouse') lastPoint = null;
    }

    window.addEventListener('resize', resizeCanvas);
    if (!reducedMotion) {
      window.addEventListener('pointermove', onPointerMove);
    }
    stage.addEventListener('pointerdown', onScratchDown);
    stage.addEventListener('pointermove', onScratchMove);
    stage.addEventListener('pointerup', onScratchUp);
    stage.addEventListener('pointercancel', onScratchUp);
    stage.addEventListener('pointerleave', onScratchLeave);

    /**
     * The hint: a finger glides across the upper part of the screen and
     * scratches a strip, then "Scratch to reveal" stays until the guest tries.
     */
    function hintPath(k: number) {
      // Across the upper coast, so the swipe uncovers both sea and land.
      const portrait = width < height;
      const y = height * (portrait ? 0.3 : 0.22);
      const x0 = width * (portrait ? 0.14 : 0.05);
      const x1 = width * (portrait ? 0.78 : 0.38);
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      return { x: x0 + (x1 - x0) * e, y: y + Math.sin(e * Math.PI) * -height * 0.018 };
    }

    function placeCaption() {
      const p = hintPath(0.5);
      captionEl.style.top = `${Math.round(p.y + brushRadius() + 14)}px`;
      captionEl.style.left = `${Math.round(p.x)}px`;
    }

    function runHint(now: number) {
      if (hintDone) return;
      if (interacted) {
        hintDone = true;
        fingerEl.style.opacity = '0';
        return;
      }
      if (hintStart < 0) {
        if (now - loadedAt < HINT_DELAY_MS) return;
        hintStart = now;
        placeCaption();
        stage.classList.add('show-hint');
      }
      const k = (now - hintStart) / HINT_SWIPE_MS;
      // 0..0.25 fade in at the start, then swipe, then lift away.
      const lead = 0.28;
      const swipe = Math.min(1, Math.max(0, (k - lead) / (1 - lead)));
      const p = hintPath(swipe);
      const fadeIn = Math.min(1, k / lead);
      const fadeOut = k > 1 ? Math.max(0, 1 - (k - 1) / 0.3) : 1;
      fingerEl.style.opacity = String(Math.min(fadeIn, fadeOut));
      const press = swipe > 0 && k <= 1 ? 0.9 : 1;
      fingerEl.style.transform = `translate(${p.x}px, ${p.y}px) scale(${press})`;
      if (swipe > 0 && k <= 1.02) {
        const prev = hintPath(Math.max(0, swipe - 0.04));
        scratch(prev, p);
      }
      if (k > 1.3) {
        hintDone = true;
        fingerEl.style.opacity = '0';
      }
    }

    /** Where the map sits this frame (same framing as the coastline). */
    function mapFrame(t: number, isPortrait: boolean, driftX: number, driftY: number): MapFrame {
      if (isPortrait) {
        // Mobile portrait: zoom tightly onto the Baja Peninsula with Cabo anchored in lower-right
        const mobileScale = Math.max(width / 370, height / 680);
        const tilt = 0.06 + (reducedMotion ? 0 : Math.sin(t * 0.08) * 0.012);
        return {
          cx: width * 0.78 + driftX,
          cy: height * 0.77 + driftY,
          rot: tilt,
          scale: mobileScale,
          ox: CABO.x,
          oy: CABO.y,
          portrait: true,
        };
      }
      // Desktop: seamless North America coastline framing
      const desktopScale = Math.max(width / 1080, height / 760) * 1.12;
      const tilt = -0.21 + (reducedMotion ? 0 : Math.sin(t * 0.08) * 0.015);
      return {
        cx: width * 0.56 + driftX,
        cy: height * 0.52 + driftY,
        rot: tilt,
        scale: desktopScale,
        ox: 520,
        oy: 370,
        portrait: false,
      };
    }

    /** Paint the map, cut to what has been scratched, onto the page. */
    function drawReveal(frameInfo: MapFrame) {
      if (!scratched && finish <= 0) return;
      revealCtx.save();
      revealCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      revealCtx.globalCompositeOperation = 'source-over';
      revealCtx.clearRect(0, 0, width, height);
      drawRevealMap(revealCtx, width, height, frameInfo, fonts);
      if (finish < 1) {
        // Keep the scratched areas, plus a uniform fade-in once finishing.
        revealCtx.setTransform(1, 0, 0, 1, 0, 0);
        revealCtx.globalCompositeOperation = 'destination-in';
        if (finish > 0) {
          const tmp = maskCtx.globalCompositeOperation;
          maskCtx.globalCompositeOperation = 'source-over';
          maskCtx.fillStyle = `rgba(0, 0, 0, ${finish.toFixed(3)})`;
          maskCtx.fillRect(0, 0, mask.width, mask.height);
          maskCtx.globalCompositeOperation = tmp;
        }
        revealCtx.imageSmoothingEnabled = true;
        revealCtx.drawImage(mask, 0, 0, reveal.width, reveal.height);
      }
      revealCtx.restore();
      ctx.drawImage(reveal, 0, 0, width, height);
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

      if (!reducedMotion) runHint(now);
      if (finishing && finish < 1) {
        finish = reducedMotion ? 1 : Math.min(1, finish + 0.025);
      }

      const portraitNow = width < height;
      const dX = reducedMotion
        ? 0
        : Math.sin(t * 0.14) * (portraitNow ? 8 : 14) - mouseX * (portraitNow ? 0.5 : 1);
      const dY = reducedMotion
        ? 0
        : Math.cos(t * 0.11) * (portraitNow ? 7 : 10) - mouseY * (portraitNow ? 0.5 : 1);
      const frameInfo = mapFrame(t, portraitNow, dX, dY);
      drawReveal(frameInfo);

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
      const isPortrait = portraitNow;
      applyFrame(ctx, frameInfo);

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
    let hintTimer = 0;
    if (!reducedMotion) {
      frame = requestAnimationFrame(render);
    } else {
      // No swipe animation: scratch the hint strip in one go and show the caption.
      hintTimer = window.setTimeout(() => {
        if (interacted) return;
        scratch(hintPath(0), hintPath(1));
        placeCaption();
        stage.classList.add('show-hint');
        render(0);
      }, HINT_DELAY_MS);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(hintTimer);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerdown', onScratchDown);
      stage.removeEventListener('pointermove', onScratchMove);
      stage.removeEventListener('pointerup', onScratchUp);
      stage.removeEventListener('pointercancel', onScratchUp);
      stage.removeEventListener('pointerleave', onScratchLeave);
    };
  }, []);

  return (
    <main className="stage" ref={mainRef} aria-label="Save the date for 11 11 27">
      <canvas id="coastline-canvas" ref={canvasRef} aria-hidden="true" />

      <div className="scratch-finger" ref={fingerRef} aria-hidden="true">
        <svg viewBox="0 0 48 64" width="48" height="64">
          <circle className="scratch-finger-tap" cx="22" cy="8" r="9" />
          <path d="M18 36V10a4 4 0 0 1 8 0v17M26 27v-3a4 4 0 0 1 8 0v4M34 28v-1a4 4 0 0 1 8 0v13c0 10-6 18-14 18h-3c-6 0-9-3-12-8L5 37.5a3.6 3.6 0 0 1 6-4l7 7" />
        </svg>
      </div>
      <p className="scratch-caption" ref={captionRef} aria-hidden="true">
        Scratch to reveal
      </p>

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
