import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { ArrowUpRight, RefreshCw, Play } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { usePhotoStrip } from "./usePhotoStrip";
import { BackLink, EASE, Footer, Heading, Pager, Reveal, SiteNav, Viewer } from "./Common";
import {
  personalArchive,
  personalArchiveItems,
  personalMedia,
  type PersonalMediaItem,
} from "./content";

function Drawing({ item, priority }: { item: PersonalMediaItem; priority: boolean }) {
  const [showPhoto, setShowPhoto] = useState(false);
  const action = showPhoto ? "Show drawing" : "Show original photo";

  // A browser history restore can reuse the previous React state.
  useEffect(() => {
    if (!showPhoto) return;
    const reset = (event: PageTransitionEvent) => {
      if (event.persisted) setShowPhoto(false);
    };
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, [showPhoto]);

  return (
    <button
      type="button"
      className={`personal-image-flip${item.flipAlignment ? ` align-${item.flipAlignment}` : ""}`}
      onClick={() => setShowPhoto((shown) => !shown)}
      aria-label={`${action} for ${item.title}`}
      aria-pressed={showPhoto}
      title={action}
    >
      <span className="personal-image-flip-face personal-image-flip-front" aria-hidden={showPhoto}>
        <img
          src={item.image}
          alt={item.imageAlt ?? ""}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
        />
      </span>
      <span className="personal-image-flip-face personal-image-flip-back" aria-hidden={!showPhoto}>
        <img
          src={item.secondaryImage}
          alt={item.secondaryImageAlt ?? ""}
          loading="lazy"
          decoding="async"
        />
      </span>
      <span className="personal-flip-hint" aria-hidden="true">
        <RefreshCw size={15} />
      </span>
    </button>
  );
}

function PersonalMediaVisual({
  item,
  priority = false,
  play = false,
}: {
  item: PersonalMediaItem;
  priority?: boolean;
  play?: boolean;
}) {
  if (item.video) {
    return (
      <video
        className="personal-media-video"
        aria-label={`Video: ${item.title}`}
        controls
        playsInline
        autoPlay={play}
        preload="none"
        poster={item.poster}
      >
        <source src={item.video} type="video/mp4" />
        Your browser does not support embedded video.
      </video>
    );
  }

  if (item.secondaryImage) {
    return <Drawing item={item} priority={priority} />;
  }

  return (
    <div className="personal-image-frame">
      <img
        src={item.image}
        alt={item.imageAlt ?? ""}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        style={item.position ? { objectPosition: item.position } : undefined}
      />
    </div>
  );
}

function PhotoViewer({
  start,
  items,
  close,
}: {
  start: number;
  items: PersonalMediaItem[];
  close: () => void;
}) {
  const [index, setIndex] = useState(start);
  const reduce = useReducedMotion();
  const item = items[index];
  const touch = useRef<React.Touch | null>(null);
  const step = (by: number) => setIndex((i) => (i + by + items.length) % items.length);

  return (
    <Viewer title="Personal archive" onClose={close} onStep={step}>
      <div
        className="photo-viewer"
        style={{ "--ratio": item.ratio } as CSSProperties}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <motion.div
          className="viewed-photo"
          key={index}
          onTouchStart={(e) => {
            touch.current = !item.video && e.touches.length === 1 ? e.touches[0] : null;
          }}
          onTouchCancel={() => {
            touch.current = null;
          }}
          onTouchEnd={(e) => {
            if (!touch.current) return;
            const dx = e.changedTouches[0].clientX - touch.current.clientX;
            const dy = e.changedTouches[0].clientY - touch.current.clientY;
            touch.current = null;
            if (Math.abs(dx) > Math.max(42, Math.abs(dy) * 1.5)) step(dx < 0 ? 1 : -1);
          }}
          initial={reduce ? false : { opacity: 0.4 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, ease: EASE }}
        >
          <PersonalMediaVisual item={item} priority play={index === start} />
        </motion.div>
        <div className="photo-count" aria-live="polite" aria-atomic="true">
          {String(index + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
          <span className="sr-only">
            {item.title}. {item.body}
          </span>
        </div>
        <Pager label="photo" onStep={step} />
      </div>
    </Viewer>
  );
}

const snapshots = [personalArchive.laptops, personalArchive.suit, personalArchive.labBench];

export function AboutStory({ children }: { children: ReactNode }) {
  const target = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [highlight, setHighlight] = useState<number | null>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target, offset: ["start end", "end start"] });
  const back = useTransform(scrollYProgress, [0, 1], ["-9%", "9%"]);
  const middle = useTransform(scrollYProgress, [0, 1], ["17%", "-17%"]);
  const front = useTransform(scrollYProgress, [0, 1], ["-16%", "16%"]);
  const orbit = useTransform(scrollYProgress, [0, 1], [-48, -18]);
  const interact = (index: number) => ({
    onPointerEnter: () => setHighlight(index),
    onPointerLeave: () => setHighlight(null),
    onFocus: () => setHighlight(index),
    onBlur: () => setHighlight(null),
    onClick: () => setActive(index),
  });
  const reference = (index: number, text: string) => (
    <button
      type="button"
      aria-haspopup="dialog"
      data-lit={highlight === index}
      {...interact(index)}
    >
      {text}
    </button>
  );
  return (
    <div className="about-layout">
      <div ref={target} className="snapshots">
        <svg viewBox="-16 -185 592 630" className="orbital-lines" aria-hidden="true">
          <motion.g style={{ rotate: reduced ? -32 : orbit }}>
            {Array.from({ length: 8 }, (_, i) => (
              <ellipse
                key={i}
                cx="280"
                cy="130"
                rx="273"
                ry={82 + i * 5}
                transform={`rotate(${i * 1.9 - 7} 280 130)`}
              />
            ))}
          </motion.g>
        </svg>
        {snapshots.map((item, i) => (
          <motion.button
            type="button"
            key={item.image}
            className="snapshot"
            aria-label={"Enlarge " + item.title}
            aria-haspopup="dialog"
            data-lit={highlight === i}
            {...interact(i)}
            style={{ y: reduced ? 0 : [back, middle, front][i] }}
          >
            <img src={item.image} loading="lazy" alt={item.imageAlt} />
          </motion.button>
        ))}
      </div>
      <Reveal className="about-copy">
        <h3>
          I study neuroscience, business, and entrepreneurship at the <em>University of Michigan.</em>
        </h3>
        <p>
          At Michigan Medicine, I worked in a {reference(2, "CRISPR lab")} studying ways to detect
          genetic changes linked to cancer. I’ve also built projects with Michigan Blockchain and
          joined the campus startup community through MCombinator, a student accelerator.
        </p>
        <p>
          Outside of class, I’m building Praxigen and learning to write better software as I go.
          I use {reference(0, "hackathons")} to try out new ideas. Lately I’ve been reading about
          EEG technology and what it can tell us about consciousness.
        </p>
        <p>
          I’m fascinated by how neuroscience and {reference(1, "space exploration")} can expand
          the scope of human consciousness and help us understand the mind and the human experience.
        </p>
        {children}
      </Reveal>
      {active !== null && (
        <PhotoViewer
          start={active}
          items={snapshots}
          close={() => {
            setActive(null);
            setHighlight(null);
          }}
        />
      )}
    </div>
  );
}

function PersonalPhotos({
  items,
  strip,
}: {
  items: PersonalMediaItem[];
  strip?: RefObject<HTMLDivElement>;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const archive = !strip;
  return (
    <>
      <div className={archive ? "personal-feed" : "personal-strip"} ref={strip}>
        {items.map((item, i) => (
          <figure
            key={item.image ?? item.poster}
            className={item.ratio > 1 ? "personal-photo horizontal" : "personal-photo"}
            style={{ "--ratio": item.ratio } as CSSProperties}
          >
            <div className="print-frame">
              {item.secondaryImage ? (
                <PersonalMediaVisual item={item} />
              ) : (
                <button
                  type="button"
                  className="photo-button"
                  onClick={() => setIndex(i)}
                  aria-haspopup="dialog"
                  aria-label={item.video ? "Play " + item.title : "Enlarge " + item.title}
                >
                  <img
                    src={item.image ?? item.poster}
                    alt={item.imageAlt ?? item.title}
                    style={{ objectPosition: item.position }}
                    loading={archive && i < 5 ? "eager" : "lazy"}
                    decoding="async"
                  />
                  {item.video && (
                    <span className="play">
                      <Play size={20} fill="currentColor" />
                    </span>
                  )}
                </button>
              )}
            </div>
          </figure>
        ))}
      </div>
      {index !== null && <PhotoViewer start={index} items={items} close={() => setIndex(null)} />}
    </>
  );
}

export function PersonalSection() {
  const { strip, slider, atStart, atEnd, step } = usePhotoStrip();
  return (
    <section className="wrap section personal" id="personal">
      <div className="section-row">
        <Heading number="04">Hobbies + interests</Heading>
        <div className="personal-controls">
          <a className="text-link" href="/me">
            Full archive <ArrowUpRight size={17} />
          </a>
          <Pager label="collection item" atStart={atStart} atEnd={atEnd} onStep={step} />
        </div>
      </div>
      <PersonalPhotos items={personalMedia} strip={strip} />
      <div className="reel-position">
        <input
          ref={slider}
          type="range"
          aria-label="Gallery position"
          min="0"
          max="100"
          step="any"
          defaultValue="0"
          onKeyDown={(event) => {
            if (
              event.key === "ArrowLeft" ||
              event.key === "ArrowRight" ||
              event.key === "ArrowUp" ||
              event.key === "ArrowDown"
            ) {
              event.preventDefault();
              step(event.key === "ArrowRight" || event.key === "ArrowUp" ? 1 : -1);
            }
          }}
        />
      </div>
    </section>
  );
}

const subjects = [
  "All",
  "Work",
  "Campus",
  "Music",
  "Drawing",
  "Sports",
  "Places",
  "People",
] as const;

export function PersonalPage() {
  const [subject, setSubject] = useState<(typeof subjects)[number]>("All");
  const reduced = useReducedMotion();
  const items =
    subject === "All"
      ? personalArchiveItems
      : personalArchiveItems.filter((item) => item.category === subject);

  return (
    <main id="top">
      <SiteNav page="personal" />
      <header className="wrap archive-head">
        <BackLink />
        <h1>
          Photo <em>archive</em>
        </h1>
        <div className="archive-toolbar">
          <div className="archive-filters" role="group" aria-label="Filter archive">
            {subjects.map((label) => (
              <button
                type="button"
                key={label}
                aria-pressed={label === subject}
                onClick={() => setSubject(label)}
              >
                {label}
                {subject === label && (
                  <motion.span
                    aria-hidden="true"
                    layoutId="archive-filter"
                    transition={{ duration: reduced ? 0 : 0.36, ease: EASE }}
                  />
                )}
              </button>
            ))}
          </div>
          <span aria-live="polite" className="archive-count">
            {items.length} {items.length === 1 ? "frame" : "frames"}
          </span>
        </div>
      </header>
      <section className="wrap archive" aria-label="Personal archive">
        <PersonalPhotos key={subject} items={items} />
      </section>
      <Footer />
    </main>
  );
}
