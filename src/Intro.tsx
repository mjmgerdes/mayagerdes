import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Mail, MapPin } from "lucide-react";
import { EASE, SocialLinks } from "./Common";
import { personalArchive, projectLinks, links } from "./content";
import { gsap, useGSAP } from "./motion";
import { PortraitLines } from "./PortraitLines";

const photos = [
  {
    image: "/profile/maya-gerdes-headshot.jpg",
    imageAlt: "Maya Gerdes",
    position: "50% 20%",
  },
  { ...personalArchive.kayak, position: "50% 50%" },
  { ...personalArchive.softballHelmet, position: "38% 40%" },
  personalArchive.childhoodGuitar,
  personalArchive.michiganGame,
];

const prints = {
  "Ann Arbor": personalArchive.michiganStadium,
  "New York": personalArchive.yankeesGame,
  michigan: personalArchive.michiganGame,
  cortex: {
    image: "/cortex.webp",
    imageAlt: "A line study of the cerebral cortex.",
    position: "center",
  },
  praxigen: {
    image: "/praxigen/workspace.webp",
    imageAlt: "The case queue in Praxigen.",
    position: "center",
  },
};
type Print = keyof typeof prints;
type City = "Ann Arbor" | "New York";

function PhotoStack({ preview, reset }: { preview: Print | null; reset: () => void }) {
  const [front, setFront] = useState(0);
  const [hovered, setHovered] = useState(false);
  const dragged = useRef(false);
  const [direction, setDirection] = useState(1);
  const reduce = useReducedMotion();
  const stack = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: stack, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, -34]);
  const deal = () => {
    if (preview) reset();
    else setFront((i) => (i + 1) % photos.length);
  };
  const insert = preview && prints[preview];
  const side = preview === "Ann Arbor" || preview === "cortex" ? -1 : 1;

  return (
    <motion.div ref={stack} className="photo-stack" style={{ y: reduce ? 0 : y }}>
      <PortraitLines />
      <button
        className="prints"
        type="button"
        aria-label={preview ? "Return to photo stack" : "Show next photo"}
        onPointerEnter={(e) => setHovered(e.pointerType === "mouse")}
        onPointerLeave={() => setHovered(false)}
        onPointerDown={() => {
          dragged.current = false;
        }}
        onClick={(event) => {
          if (dragged.current && event.detail) return;
          setDirection(1);
          deal();
        }}
        title={preview ? "Return to photo stack" : "Next photo"}
      >
        <AnimatePresence custom={direction}>
          {[2, 1, 0].map((depth) => {
            const index = (front + depth) % photos.length;
            const photo = photos[index];
            return (
              <motion.span
                className="print"
                key={index}
                style={{ zIndex: 3 - depth }}
                initial={reduce ? false : { y: 18, rotate: 0, opacity: 0, scale: 0.9 }}
                animate={{
                  x: (hovered && !reduce ? ["0%", "-14%", "13%"] : ["0%", "-10%", "9%"])[depth],
                  y: [hovered && !reduce ? -6 : 0, 2, -5][depth],
                  rotate: (hovered && !reduce ? [0, -13, 15] : [2, -10, 12])[depth],
                  opacity: 1,
                  scale: [1, 0.97, 0.94][depth],
                }}
                exit="away"
                variants={{
                  away: (side: number) =>
                    reduce
                      ? { opacity: 0, transition: { duration: 0 } }
                      : {
                          x: side * 160,
                          y: -22,
                          rotate: 16 * side,
                          opacity: 0,
                          transition: { duration: 0.35, ease: [0.42, 0, 0.64, 1] },
                        },
                }}
                transition={
                  reduce
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 180, damping: 22, mass: 1 }
                }
                drag={!depth && !reduce ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.45}
                dragMomentum={false}
                onDragStart={() => {
                  dragged.current = true;
                }}
                onDragEnd={(_, info) => {
                  if (Math.abs(info.offset.x) > 45) {
                    setDirection(Math.sign(info.offset.x));
                    deal();
                  }
                }}
                aria-hidden={!!preview || depth !== 0}
              >
                <img
                  draggable={false}
                  src={photo.image}
                  alt={photo.imageAlt}
                  style={{ objectPosition: photo.position }}
                />
              </motion.span>
            );
          })}
        </AnimatePresence>
        <AnimatePresence initial={false}>
          {insert && (
            <motion.span
              key={preview}
              className="print city-print"
              data-preview={preview}
              initial={reduce ? false : { opacity: 0, x: side * 36, y: 14, rotate: side * 11 }}
              animate={{ opacity: 1, x: 0, y: 0, rotate: side * 3 }}
              exit={{ opacity: 0, y: reduce ? 0 : 9, transition: { duration: reduce ? 0 : 0.18 } }}
              transition={{
                duration: reduce ? 0 : 0.44,
                ease: EASE,
                opacity: { duration: reduce ? 0 : 0.14 },
              }}
            >
              <img
                draggable={false}
                src={insert.image}
                alt={insert.imageAlt}
                style={{ objectPosition: insert.position }}
              />
            </motion.span>
          )}
        </AnimatePresence>
      </button>
      <span className="sr-only" aria-live="polite">
        {insert?.imageAlt ?? photos[front].imageAlt}
      </span>
    </motion.div>
  );
}

export function Intro() {
  const copy = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .from(".location", { y: 8, opacity: 0, duration: 0.45 })
          .from(
            "h1 > *",
            {
              yPercent: 120,
              rotation: 5,
              transformOrigin: "left bottom",
              duration: 0.83,
              stagger: 0.095,
              clearProps: "transform,transformOrigin",
            },
            0.04,
          )
          .from(
            ".intro-line, .intro-actions",
            { y: 15, opacity: 0, duration: 0.65, stagger: 0.08 },
            0.24,
          );
      });
    },
    { scope: copy },
  );
  const [pinned, setPinned] = useState<City | null>(null);
  const [peek, setPeek] = useState<Print | null>(null);
  const reset = () => {
    setPinned(null);
    setPeek(null);
  };
  const preview = (name: Print) => ({
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType === "mouse") setPeek(name);
    },
    onPointerLeave: () => setPeek(null),
    onFocus: (e: React.FocusEvent) => {
      if (e.currentTarget.matches(":focus-visible")) setPeek(name);
    },
    onBlur: () => setPeek(null),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Escape") reset();
    },
  });
  const cityButton = (name: City) => (
    <button
      type="button"
      aria-pressed={pinned === name}
      data-current={(peek ?? pinned) === name}
      {...preview(name)}
      onClick={() => {
        setPinned(pinned === name ? null : name);
        setPeek(null);
      }}
    >
      {name}
    </button>
  );
  return (
    <header className="portrait-stage">
      <div className="intro wrap">
        <div ref={copy} className="intro-copy">
          <div className="location">
            <MapPin size={16} strokeWidth={1.8} />
            {cityButton("Ann Arbor")} / {cityButton("New York")}
          </div>
          <h1>
            <span>Maya</span> <em>Gerdes</em>
          </h1>
          <p className="intro-line">
            I founded{" "}
            <a
              href={projectLinks.praxigen}
              target="_blank"
              rel="noreferrer"
              {...preview("praxigen")}
            >
              <img src="/logos/praxigen.png" alt="" />
              Praxigen
            </a>{" "}
            to help doctors get insurance approval for treatment. I study{" "}
            <a className="cortex-link" href="#neuroscience" {...preview("cortex")}>
              neuroscience
            </a>{" "}
            at the{" "}
            <a href="#about" {...preview("michigan")}>
              University of Michigan
            </a>
            .
          </p>
          <div className="intro-actions">
            <a className="email" href={links.email}>
              <Mail size={18} /> mjgerdes@umich.edu
            </a>
            <SocialLinks />
          </div>
        </div>
        <PhotoStack preview={peek ?? pinned} reset={reset} />
      </div>
    </header>
  );
}
