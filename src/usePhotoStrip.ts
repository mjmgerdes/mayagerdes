import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { gsap } from "./motion";

export function usePhotoStrip() {
  const strip = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const stops = useRef<number[]>([]);
  const reduce = useReducedMotion();
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const settle = (target: number) => {
    const row = strip.current!;
    const finish = () => row.classList.remove("scrubbing");
    gsap.killTweensOf(row);
    if (reduce || Math.abs(target - row.scrollLeft) < 2) {
      row.scrollLeft = target;
      finish();
      return;
    }
    row.classList.add("scrubbing");
    gsap.to(row, {
      scrollLeft: target,
      ease: "power3.out",
      duration: 0.55,
      onComplete: finish,
    });
  };

  const step = (delta: number) => {
    const row = strip.current!;
    const order = delta < 0 ? [...stops.current].reverse() : stops.current;
    const target = order.find((x) => (x - row.scrollLeft) * delta > 2);
    if (target !== undefined) settle(target);
  };

  useEffect(() => {
    const row = strip.current!;
    const input = slider.current!;
    const track = input.parentElement!;
    let max = 0;
    let centers: number[] = [];
    let halfWidth = 0;
    let drag: { x: number; left: number } | null = null;
    let moved = false;

    const sync = () => {
      const progress = max ? gsap.utils.clamp(0, 1, row.scrollLeft / max) : 0;
      setAtStart(row.scrollLeft <= 1);
      setAtEnd(row.scrollLeft >= max - 1);
      input.value = String(progress * 100);
      // Bend the reel without transforming the scroll-snap targets.
      if (!reduce) {
        centers.forEach((center, i) => {
          const d = gsap.utils.clamp(-1, 1, (center - row.scrollLeft) / halfWidth);
          const frame = row.children[i] as HTMLElement;
          frame.style.setProperty("--turn", (d * 4).toFixed(2) + "deg");
          frame.style.setProperty("--arc", (d * d * 38).toFixed(1) + "px");
        });
      }
    };
    // Match the varying photo widths, without the page margins at either end.
    const measure = () => {
      const photos = Array.from(row.children, (child) => child.getBoundingClientRect());
      const length = photos[photos.length - 1].right - photos[0].left;
      max = row.scrollWidth - row.clientWidth;
      stops.current = photos.map(({ left }) => Math.min(max, left - photos[0].left));
      halfWidth = row.clientWidth / 2;
      const center = row.getBoundingClientRect().left + halfWidth;
      centers = photos.map((rect) => rect.left + rect.width / 2 - center + row.scrollLeft);
      track.style.setProperty("--window", (1 - max / length) * 100 + "%");
      sync();
    };
    const interrupt = () => {
      gsap.killTweensOf(row);
      row.classList.remove("scrubbing");
    };
    const scrub = () => {
      gsap.killTweensOf(row);
      row.classList.add("scrubbing");
      row.scrollLeft = (max * input.valueAsNumber) / 100;
    };
    const snap = () => settle(gsap.utils.snap(stops.current, row.scrollLeft));
    const down = (event: PointerEvent) => {
      drag = null;
      moved = false;
      interrupt();
      // Leave touch and trackpad scrolling to the browser.
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      drag = { x: event.clientX, left: row.scrollLeft };
    };
    const move = (event: PointerEvent) => {
      if (!drag || !event.buttons) return;
      const offset = drag.x - event.clientX;
      if (!moved && Math.abs(offset) < 5) return;
      if (!moved) {
        moved = true;
        row.setPointerCapture(event.pointerId);
        row.classList.add("scrubbing");
      }
      row.scrollLeft = drag.left + offset;
    };
    const up = () => {
      if (drag && moved) snap();
      drag = null;
    };
    const leave = () => {
      if (!moved) drag = null;
    };
    const click = (event: MouseEvent) => {
      if (moved && event.detail) event.stopPropagation();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    const listeners = new AbortController();
    const { signal } = listeners;
    row.addEventListener("scroll", sync, { signal });
    row.addEventListener("wheel", interrupt, { signal, passive: true });
    row.addEventListener("focusin", interrupt, { signal });
    row.addEventListener("pointerdown", down, { signal });
    row.addEventListener("pointermove", move, { signal });
    row.addEventListener("pointerleave", leave, { signal });
    row.addEventListener("pointerup", up, { signal });
    row.addEventListener("pointercancel", up, { signal });
    row.addEventListener("lostpointercapture", up, { signal });
    row.addEventListener("click", click, { signal, capture: true });
    row.addEventListener("dragstart", (event) => event.preventDefault(), { signal });
    input.addEventListener("input", scrub, { signal });
    input.addEventListener("change", snap, { signal });
    input.addEventListener("pointercancel", interrupt, { signal });
    return () => {
      listeners.abort();
      observer.disconnect();
      interrupt();
    };
  }, [reduce]);

  return { strip, slider, atStart, atEnd, step };
}
