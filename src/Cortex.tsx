import { useEffect, useRef, useState } from "react";
import { useInView, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { ArrowUpRight, Rotate3D } from "lucide-react";
import { gsap, ScrollTrigger, useGSAP } from "./motion";

export function Neuroscience() {
  const section = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const plate = section.current!;
        const work = document.getElementById("work")!;
        const inset = () => Math.max(0, work.getBoundingClientRect().left - 16);
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: plate,
              start: "top bottom",
              end: "top 45%",
              scrub: 0.28,
              invalidateOnRefresh: true,
            },
          })
          .fromTo(
            ".plate-paper",
            { clipPath: () => `inset(0px ${inset()}px round 8px)` },
            { clipPath: "inset(0px 0px round 0px)", duration: 1 },
            0,
          )
          .from(".cortex", { scale: 0.9, duration: 1 }, 0);

        // Keep the quote in normal flow. The horizon lags behind the print.
        gsap
          .timeline({
            defaults: { ease: "none", duration: 1 },
            scrollTrigger: {
              trigger: plate,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          })
          .fromTo(".plate-paper img", { yPercent: -5 }, { yPercent: 11 }, 0)
          .fromTo(".cortex-print", { yPercent: 8 }, { yPercent: -8 }, 0);

        // The work index can change height without a window resize (grid/list).
        const observer = new ResizeObserver(() => ScrollTrigger.refresh());
        observer.observe(work);
        return () => observer.disconnect();
      });
    },
    { scope: section },
  );

  return (
    <aside ref={section} id="neuroscience" className="thesis" aria-label="Neuroscience and design">
      <div className="plate-paper" aria-hidden="true">
        <img src="/blue-hour.webp" loading="lazy" alt="" />
      </div>
      <div className="wrap thesis-layout">
        <div className="thesis-copy">
          <blockquote>
            I am drawn to the point where a complex system becomes an <em>ordinary human task.</em>
          </blockquote>
          <p>That is where design, judgment, and the quality of the next action matter most.</p>
        </div>
        <Cortex />
      </div>
    </aside>
  );
}

function Cortex() {
  const figure = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const dial = useRef<HTMLInputElement>(null);
  const drag = useRef<{ x: number; from: number } | null>(null);
  const [status, setStatus] = useState<"waiting" | "interactive" | "still">("waiting");
  const ready = status === "interactive";
  const reduce = useReducedMotion();
  const nearby = useInView(figure, { margin: "600px 0px", once: true });
  const angle = useMotionValue(-10);
  const smooth = useSpring(angle, { stiffness: 160, damping: 26 });
  const rotation = reduce ? angle : smooth;
  const manual = useRef(false);

  useGSAP(
    () => {
      if (reduce || manual.current) return;
      const follow = (trigger: ScrollTrigger) => {
        if (!manual.current) angle.set((trigger.progress - 0.5) * 142 - 10);
      };
      ScrollTrigger.create({
        trigger: figure.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate: follow,
        onRefresh: follow,
      });
    },
    { dependencies: [reduce], revertOnUpdate: true },
  );

  useEffect(() => {
    if (!nearby) return;
    const el = canvas.current!;
    const controller = new AbortController();
    const { signal } = controller;
    let dispose: (() => void) | undefined;
    async function init() {
      const [{ makeCortex }, response] = await Promise.all([
        import("./cortexRenderer"),
        fetch("/cortex.bin", { signal }),
      ]);
      if (!response.ok) throw Error("Model unavailable");
      const data = await response.arrayBuffer();
      if (signal.aborted) return;
      const model = makeCortex(el, data);
      if (!model) return setStatus("still");
      const draw = () => {
        const yaw = rotation.get();
        // The print is complete before it reaches the center of the viewport.
        const progress = manual.current || reduce ? 1 : gsap.utils.clamp(0, 1, (yaw + 66) / 32);
        model.draw((yaw * Math.PI) / 180, 0.26, progress);
        if (dial.current && !manual.current) {
          dial.current.value = String(Math.round(yaw));
        }
      };
      const resize = () => {
        model.resize();
        draw();
      };
      const observer = new ResizeObserver(resize);
      observer.observe(el);
      const stop = rotation.on("change", draw);
      dispose = () => {
        observer.disconnect();
        stop();
        model.dispose();
      };
      resize();
      setStatus("interactive");
    }
    // Use the static plate when WebGL or the optional mesh is unavailable.
    init().catch(() => {
      if (!signal.aborted) setStatus("still");
    });
    return () => {
      controller.abort();
      dispose?.();
    };
  }, [nearby, rotation, reduce]);

  const turn = (value: number) => {
    manual.current = true;
    angle.set(Math.min(180, Math.max(-180, value)));
    if (dial.current) dial.current.value = String(Math.round(angle.get()));
  };

  return (
    <figure ref={figure} className="cortex" data-ready={ready}>
      <div className="cortex-print">
        {status === "still" && <img src="/cortex.webp" alt="" />}
        <canvas
          ref={canvas}
          role="img"
          aria-label="Engraved line study of the cerebral cortex"
          onPointerDown={(event) => {
            if (!ready || !event.isPrimary || event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { x: event.clientX, from: rotation.get() };
          }}
          onPointerMove={(event) => {
            if (!drag.current || !event.isPrimary) return;
            turn(
              drag.current.from +
                (280 * (event.clientX - drag.current.x)) / event.currentTarget.clientWidth,
            );
          }}
          onLostPointerCapture={() => {
            drag.current = null;
          }}
        />
      </div>
      <figcaption>
        <a
          href="/cortex-license.txt"
          target="_blank"
          rel="noreferrer"
          title="Model and illustration credits"
        >
          Cortex: A. Winkler <ArrowUpRight size={14} />
        </a>
        <label className="cortex-dial" hidden={!ready}>
          <Rotate3D size={18} />
          <input
            type="range"
            min="-180"
            max="180"
            defaultValue="-10"
            ref={dial}
            aria-label="Rotate cerebral cortex"
            onChange={(e) => turn(e.target.valueAsNumber)}
          />
        </label>
      </figcaption>
    </figure>
  );
}
