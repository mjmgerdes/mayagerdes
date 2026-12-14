import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Mail, MapPin } from "lucide-react";
import { EASE, SocialLinks } from "./Common";
import { personalArchive, projectLinks, links } from "./content";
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

const locations = {
  "Ann Arbor": personalArchive.michiganStadium,
  "New York": personalArchive.yankeesGame,
};
type City = keyof typeof locations;

function PhotoStack({ city, reset }: { city: City | null; reset: () => void }) {
  const [front, setFront] = useState(0);
  const [hovered, setHovered] = useState(false);
  const dragged = useRef(false);
  const [direction, setDirection] = useState(1);
  const reduce = useReducedMotion();
  const stack = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: stack, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, -34]);
  const deal = () => {
    if (city) reset();
    else setFront((i) => (i + 1) % photos.length);
  };
  const place = city && locations[city];
  const side = city === "Ann Arbor" ? -1 : 1;

  return (
    <motion.div ref={stack} className="photo-stack" style={{ y: reduce ? 0 : y }}>
      <PortraitLines />
      <button
        className="prints"
        type="button"
        aria-label={city ? "Return to photo stack" : "Show next photo"}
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
        title={city ? "Return to photo stack" : "Next photo"}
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
                aria-hidden={!!city || depth !== 0}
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
          {place && (
            <motion.span
              key={city}
              className="print city-print"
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
                src={place.image}
                alt={place.imageAlt}
                style={{ objectPosition: place.position }}
              />
            </motion.span>
          )}
        </AnimatePresence>
      </button>
      <span className="sr-only" aria-live="polite">
        {place?.imageAlt ?? photos[front].imageAlt}
      </span>
    </motion.div>
  );
}

export function Intro() {
  const reduce = useReducedMotion();
  const [pinned, setPinned] = useState<City | null>(null);
  const [peek, setPeek] = useState<City | null>(null);
  const city = peek ?? pinned;
  const reset = () => {
    setPinned(null);
    setPeek(null);
  };
  const cityButton = (name: City) => (
    <button
      type="button"
      aria-pressed={pinned === name}
      data-current={city === name}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setPeek(name);
      }}
      onPointerLeave={() => setPeek(null)}
      onClick={() => {
        setPinned(pinned === name ? null : name);
        setPeek(null);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") reset();
      }}
    >
      {name}
    </button>
  );
  const entry = {
    hidden: { opacity: 0, y: 14 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE } },
  };
  return (
    <header className="portrait-stage">
      <div className="intro wrap">
        <motion.div
          className="intro-copy"
          initial={reduce ? false : "hidden"}
          animate="visible"
          transition={{ staggerChildren: 0.075 }}
        >
          <motion.div className="location" variants={entry}>
            <MapPin size={16} strokeWidth={1.8} />
            {cityButton("Ann Arbor")} / {cityButton("New York")}
          </motion.div>
          <motion.h1 variants={entry}>
            Maya <em>Gerdes</em>
          </motion.h1>
          <motion.p className="intro-line" variants={entry}>
            I founded{" "}
            <a href={projectLinks.praxigen} target="_blank" rel="noreferrer">
              <img src="/logos/praxigen.png" alt="" />
              Praxigen
            </a>{" "}
            to help doctors get insurance approval for treatment. I study{" "}
            <a className="cortex-link" href="#neuroscience">
              neuroscience
            </a>{" "}
            at the <a href="#about">University of Michigan</a>.
          </motion.p>
          <motion.div className="intro-actions" variants={entry}>
            <a className="email" href={links.email}>
              <Mail size={18} /> mjgerdes@umich.edu
            </a>
            <SocialLinks />
          </motion.div>
        </motion.div>
        <PhotoStack city={city} reset={reset} />
      </div>
    </header>
  );
}
