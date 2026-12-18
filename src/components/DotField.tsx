"use client";

import { useEffect, useRef } from "react";

/**
 * The homepage intro's background: a grid of small dots, like points on a scatter plot,
 * that swell and pick up the accent colour near the cursor and drift in a slow wave.
 * Still (drawn once) on touch screens and for people who prefer reduced motion, and the
 * animation only runs while the intro is on screen.
 */

const GAP = 24; // px between dots
const BASE_R = 1; // resting dot radius
const REACH = 140; // px around the cursor that reacts

export function DotField({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const still =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.matchMedia("(pointer: coarse)").matches;

    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;
    // Cursor position eased toward the real one so the ripple glides instead of jumping.
    const target = { x: -9999, y: -9999 };
    const cursor = { x: -9999, y: -9999 };
    let colors = readColors();

    function readColors() {
      const s = getComputedStyle(document.documentElement);
      return { dot: s.getPropertyValue("--faint").trim(), accent: s.getPropertyValue("--accent").trim() };
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas!.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (still) draw(0);
    }

    function draw(t: number) {
      ctx!.clearRect(0, 0, width, height);
      cursor.x += (target.x - cursor.x) * 0.12;
      cursor.y += (target.y - cursor.y) * 0.12;

      const offsetX = (width % GAP) / 2;
      const offsetY = (height % GAP) / 2;
      for (let x = offsetX; x < width; x += GAP) {
        for (let y = offsetY; y < height; y += GAP) {
          const wave = still ? 0 : Math.sin(x * 0.012 + y * 0.008 + t * 0.0006) * 0.5 + 0.5;
          const d = Math.hypot(x - cursor.x, y - cursor.y);
          const near = d < REACH ? 1 - d / REACH : 0;
          const ease = near * near;
          // Dots near the cursor get pushed outward a little, like a ripple.
          const push = ease * 6;
          const px = d > 0 ? x + ((x - cursor.x) / d) * push : x;
          const py = d > 0 ? y + ((y - cursor.y) / d) * push : y;

          ctx!.globalAlpha = 0.28 + wave * 0.17 + ease * 0.55;
          ctx!.fillStyle = ease > 0.05 ? colors.accent : colors.dot;
          ctx!.beginPath();
          ctx!.arc(px, py, BASE_R + wave * 0.35 + ease * 1.6, 0, Math.PI * 2);
          ctx!.fill();
        }
      }
      ctx!.globalAlpha = 1;
    }

    function loop(t: number) {
      draw(t);
      frame = visible ? requestAnimationFrame(loop) : 0;
    }

    function onMove(e: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      target.x = e.clientX - rect.left;
      target.y = e.clientY - rect.top;
    }
    function onLeave() {
      target.x = target.y = -9999;
    }

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    const onScheme = () => {
      colors = readColors();
      if (still) draw(0);
    };
    scheme.addEventListener("change", onScheme);

    let io: IntersectionObserver | undefined;
    if (!still) {
      io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !frame) frame = requestAnimationFrame(loop);
      });
      io.observe(canvas);
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      frame = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io?.disconnect();
      scheme.removeEventListener("change", onScheme);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className={className} />;
}
