import { useEffect, useRef, useState, type RefObject } from "react";
import { ArrowUpRight, RefreshCw, Play } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { BackLink, EASE, Footer, Heading, Pager, SiteNav, Viewer } from "./Common";
import {
  personalArchive,
  personalArchiveItems,
  personalMedia,
  type PersonalMediaItem,
} from "./content";

function PersonalMediaVisual({
  item,
  priority = false,
  play = false,
}: {
  item: PersonalMediaItem;
  priority?: boolean;
  play?: boolean;
}) {
  const [isFlipped, setIsFlipped] = useState(false);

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
    return (
      <button
        type="button"
        className={`personal-image-flip${
          item.flipAlignment ? ` align-${item.flipAlignment}` : ""
        }${isFlipped ? " is-flipped" : ""}`}
        onClick={() => setIsFlipped((flipped) => !flipped)}
        aria-label={
          isFlipped ? `Show drawing for ${item.title}` : `Show original photo for ${item.title}`
        }
        aria-pressed={isFlipped}
      >
        <span className="personal-image-flip-inner">
          <span
            className="personal-image-flip-face personal-image-flip-front"
            aria-hidden={isFlipped}
          >
            <img
              src={item.image}
              alt={item.imageAlt ?? ""}
              loading={priority ? "eager" : "lazy"}
              decoding="async"
            />
            <span className="personal-flip-hint">
              <RefreshCw size={13} aria-hidden="true" />
              Original photo
            </span>
          </span>
          <span
            className="personal-image-flip-face personal-image-flip-back"
            aria-hidden={!isFlipped}
          >
            <img
              src={item.secondaryImage}
              alt={item.secondaryImageAlt ?? ""}
              loading="lazy"
              decoding="async"
            />
            <span className="personal-flip-hint">
              <RefreshCw size={13} aria-hidden="true" />
              Back to drawing
            </span>
          </span>
        </span>
      </button>
    );
  }

  return (
    <div className={`personal-image-frame fit-${item.fit ?? "cover"}`}>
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
  const step = (by: number) => setIndex((i) => (i + by + items.length) % items.length);

  return (
    <Viewer title="Personal archive" onClose={close} onStep={step}>
      <div className="photo-viewer">
        <motion.div
          className="viewed-photo"
          key={index}
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, ease: EASE }}
        >
          <PersonalMediaVisual item={item} priority play={index === start} />
        </motion.div>
        <div className="photo-description">
          <div aria-live="polite">
            {item.detail && <span>{item.detail}</span>}
            <h3>{item.title}</h3>
            {item.body && <p>{item.body}</p>}
          </div>
          <Pager label="photo" onStep={step} />
        </div>
      </div>
    </Viewer>
  );
}

const snapshots = [
  personalArchive.michiganStadium,
  personalArchive.labBench,
  personalArchive.eyeStudy,
];

export function AboutPhotos() {
  const target = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target, offset: ["start end", "end start"] });
  const slow = useTransform(scrollYProgress, [0, 1], [28, -20]);
  const fast = useTransform(scrollYProgress, [0, 1], [88, -38]);
  const near = useTransform(scrollYProgress, [0, 1], [124, -58]);
  return (
    <div ref={target} className="snapshots">
      {snapshots.map((item, i) => (
        <motion.button
          type="button"
          key={item.title}
          className="snapshot"
          aria-label={"Enlarge " + item.title}
          aria-haspopup="dialog"
          onClick={() => setActive(i)}
          style={{ y: reduced ? 0 : [slow, fast, near][i] }}
        >
          <img src={item.image} loading="lazy" alt={item.imageAlt} />
        </motion.button>
      ))}
      {active !== null && (
        <PhotoViewer start={active} items={snapshots} close={() => setActive(null)} />
      )}
    </div>
  );
}

function PersonalPhotos({
  archive = false,
  strip,
}: {
  archive?: boolean;
  strip?: RefObject<HTMLDivElement>;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const items = archive ? personalArchiveItems : personalMedia;
  return (
    <>
      <div className={archive ? "personal-feed" : "personal-strip"} ref={strip}>
        {items.map((item, i) => (
          <figure
            key={item.title}
            className={"personal-photo shape-" + item.shape + (item.video ? " film" : "")}
          >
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
                  loading={archive && i < 4 ? "eager" : "lazy"}
                />
                {item.video && (
                  <span className="play">
                    <Play size={20} fill="currentColor" />
                  </span>
                )}
              </button>
            )}
            {!archive && (
              <figcaption>
                <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                {item.shortTitle}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
      {index !== null && <PhotoViewer start={index} items={items} close={() => setIndex(null)} />}
    </>
  );
}

export function PersonalSection() {
  const strip = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  useEffect(() => {
    const row = strip.current!;
    const measure = () => {
      setAtStart(row.scrollLeft <= 1);
      setAtEnd(row.scrollLeft + row.clientWidth >= row.scrollWidth - 1);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    row.addEventListener("scroll", measure);
    return () => {
      observer.disconnect();
      row.removeEventListener("scroll", measure);
    };
  }, []);
  const step = (delta: number) => {
    const row = strip.current!;
    const first = row.children[0].getBoundingClientRect().left;
    const stops = Array.from(row.children, (child) => child.getBoundingClientRect().left - first);
    if (delta < 0) stops.reverse();
    const target = stops.find((x) => (x - row.scrollLeft) * delta > 2);
    if (target !== undefined)
      row.scrollTo({ left: target, behavior: reduce ? "instant" : "smooth" });
  };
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
      <PersonalPhotos strip={strip} />
    </section>
  );
}

export function PersonalPage() {
  return (
    <main id="top">
      <SiteNav page="personal" />
      <header className="wrap archive-head">
        <BackLink />
        <h1>
          Outside the <em>resume.</em>
        </h1>
        <p>Music, drawings, movement, the people I love, and a few places I keep returning to.</p>
      </header>
      <section className="wrap archive" aria-label="Personal archive">
        <PersonalPhotos archive />
      </section>
      <Footer />
    </main>
  );
}
