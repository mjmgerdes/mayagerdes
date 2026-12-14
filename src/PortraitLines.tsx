import { useEffect, useRef } from "react";
import { animate, useMotionValue, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { EASE } from "./Common";

// Two halves of the same family of curves, printed either side of the photographs.
const spring = { stiffness: 62, damping: 16, mass: 1 };

export function PortraitLines() {
  const back = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);
  const ink = useMotionValue(0);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: back,
    offset: ["start start", "end start"],
  });

  useEffect(() => {
    const under = back.current!;
    const over = front.current!;
    const header = under.closest("header")!;
    const a = under.getContext("2d");
    const b = over.getContext("2d");
    if (!a || !b) return;
    let frame = 0;
    let width = 0;
    const draw = () => {
      frame = 0;
      const dx = reduce ? 0 : x.get();
      const dy = reduce ? 0 : y.get();
      const t = reduce ? 0 : scrollYProgress.get();
      const n = width > 530 ? 27 : 18;
      const progress = reduce ? 1 : ink.get();
      for (const ctx of [a, b]) {
        ctx.clearRect(0, 0, 1000, 700);
        ctx.lineWidth = width > 530 ? 1.32 : 1.62;
        ctx.setLineDash(progress < 1 ? [progress * 1210, 1300] : []);
        ctx.globalAlpha = Math.min(progress * 2, 1);
      }
      for (let i = 0; i < n; i++) {
        const r = i / (n - 1);
        const s = r - 0.5;
        const bend = Math.sin(r * Math.PI);
        const left = 87 - 42 * s + 14 * dx + 35 * t;
        const rise = 452 + 130 * s + 27 * dy + dx * 43;
        const right = 887 - 124 * s + 19 * dx;
        const drop = 203 + s * 128 - 39 * dy + t * 59;
        const color = `rgba(${13 + r * 13},${49 + 37 * r},246,${0.58 + bend * 0.28})`;
        a.beginPath();
        a.strokeStyle = color;
        a.moveTo(left, rise);
        a.bezierCurveTo(left + 43, rise - 182, 585, 64 + s * 178, 759, 60 + 71 * s);
        a.bezierCurveTo(877, 57 - 8 * s, right + 24, drop - 99, right, drop);
        a.stroke();
        b.beginPath();
        b.strokeStyle = color;
        b.moveTo(right, drop);
        b.bezierCurveTo(
          right - 53,
          drop + 217,
          488 + 72 * s,
          583 - 87 * t + dy * 72 - 71 * s,
          273,
          598 + 56 * s - 17 * t,
        );
        b.bezierCurveTo(115, 609 + 151 * s - 8 * t - 22 * dy, left - 29, rise + 121, left, rise);
        b.stroke();
      }
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const observer = new ResizeObserver(() => {
      width = under.clientWidth;
      const resolution = Math.max(2, window.devicePixelRatio);
      for (const ctx of [a, b]) {
        ctx.canvas.width = Math.round(width * resolution);
        ctx.canvas.height = Math.round(width * 0.7 * resolution);
        ctx.scale(ctx.canvas.width / 1000, ctx.canvas.height / 700);
      }
      request();
    });
    observer.observe(under);
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = header.getBoundingClientRect();
      x.set(((event.clientX - rect.x) * 2) / rect.width - 1);
      y.set(((event.clientY - rect.y) * 2) / rect.height - 1);
    };
    const reset = () => {
      x.set(0);
      y.set(0);
    };
    if (!reduce) {
      header.addEventListener("pointermove", move);
      header.addEventListener("pointerleave", reset);
    }
    const reveal = !reduce && animate(ink, 1, { duration: 1.05, ease: EASE, delay: 0.12 });
    const stop = reduce ? [] : [x, y, ink, scrollYProgress].map((v) => v.on("change", request));
    return () => {
      if (reveal) reveal.stop();
      cancelAnimationFrame(frame);
      stop.forEach((off) => off());
      observer.disconnect();
      header.removeEventListener("pointermove", move);
      header.removeEventListener("pointerleave", reset);
    };
  }, [x, y, ink, scrollYProgress, reduce]);
  return (
    <>
      <canvas className="portrait-lines" ref={back} aria-hidden="true" />
      <canvas className="portrait-lines top-lines" ref={front} aria-hidden="true" />
    </>
  );
}
