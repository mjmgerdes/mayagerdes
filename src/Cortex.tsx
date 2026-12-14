import { useEffect, useRef, useState } from "react";
import { useInView, useMotionValue, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight, Rotate3D } from "lucide-react";

export function Cortex() {
  const figure = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const dial = useRef<HTMLInputElement>(null);
  const drag = useRef<{ x: number; from: number } | null>(null);
  const [status, setStatus] = useState<"waiting" | "interactive" | "still">("waiting");
  const ready = status === "interactive";
  const reduce = useReducedMotion();
  const nearby = useInView(figure, { margin: "600px 0px", once: true });
  const { scrollYProgress } = useScroll({ target: figure, offset: ["start end", "end start"] });
  const angle = useMotionValue(-10);
  const smooth = useSpring(angle, { stiffness: 160, damping: 26 });
  const rotation = reduce ? angle : smooth;
  const manual = useRef(false);

  useEffect(() => {
    if (manual.current) return;
    const follow = (t: number) => {
      if (!manual.current) angle.set(reduce ? -10 : (t - 0.5) * 142 - 10);
    };
    follow(scrollYProgress.get());
    return scrollYProgress.on("change", follow);
  }, [angle, reduce, scrollYProgress]);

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
        model.draw((yaw * Math.PI) / 180, 0.26);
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
  }, [nearby, rotation]);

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
          aria-label="Cobalt line study of the cerebral cortex"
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
