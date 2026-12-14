import { useRef, useState } from "react";
import { ArrowUpRight, LayoutGrid, List, Plus, Trophy } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { EASE, Heading, Pager, Reveal, Viewer } from "./Common";
import { projects, type Project } from "./content";
import { gsap, useGSAP } from "./motion";

function screensFor(project: Project) {
  return [
    {
      src: project.image,
      alt: project.imageAlt,
      caption:
        project.name === "Praxigen"
          ? "Case queue"
          : project.name === "Relage"
            ? "Care dashboard"
            : "Product interface",
    },
    ...(project.slides ?? []),
  ];
}

type Selection = { project: Project; screen: number };

function ProjectPreview({
  project,
  list,
  open,
}: {
  project: Project;
  list: boolean;
  open: (selection: Selection) => void;
}) {
  const featured = project.name === "Praxigen" || project.name === "Relage";
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const screens = screensFor(project);
  const browse = !list && screens.length > 1;
  const screen = browse ? index : 0;

  return (
    <motion.button
      layout={!reduce}
      layoutDependency={list}
      transition={{ layout: { duration: 0.42, ease: EASE } }}
      className="preview"
      aria-label={"Preview " + project.name}
      aria-haspopup="dialog"
      onPointerEnter={() => setIndex(0)}
      onFocus={(event) => {
        if (event.currentTarget.matches(":focus-visible")) setIndex(0);
      }}
      onKeyDown={(event) => {
        if (!browse || !["ArrowRight", "ArrowLeft"].includes(event.key)) return;
        event.preventDefault();
        const delta = event.key === "ArrowRight" ? 1 : -1;
        setIndex((index + delta + screens.length) % screens.length);
      }}
      onClick={() => open({ project, screen })}
    >
      <span className={featured ? "project-image featured" : "project-image"}>
        {featured && (
          <>
            <img
              className="cover-art"
              src={"/projects/" + project.name.toLowerCase() + "-glass.webp"}
              alt=""
            />
            <span className="project-mark" aria-hidden="true">
              {project.name === "Praxigen" ? (
                <>
                  <img src="/logos/praxigen.png" alt="" />
                  Praxigen
                </>
              ) : (
                <img src="/logos/relage.png" alt="" />
              )}
            </span>
          </>
        )}
        <img
          className="interface"
          src={screens[screen].src}
          alt={screens[screen].alt}
          loading={featured ? "eager" : "lazy"}
        />
        {browse && (
          <>
            <span className="sr-only" aria-live="polite">
              {screens[screen].caption}
            </span>
            <span className="proof-strip" aria-hidden="true">
              {screens.map((slide, i) => (
                <span
                  key={slide.src}
                  data-current={i === screen}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse") setIndex(i);
                  }}
                >
                  <img src={slide.src} alt="" loading="lazy" draggable={false} />
                </span>
              ))}
            </span>
          </>
        )}
        <span className="open-hint">
          <Plus size={20} />
        </span>
      </span>
    </motion.button>
  );
}

function ProjectDetails({ selection, onClose }: { selection: Selection; onClose: () => void }) {
  const { project } = selection;
  const [screen, setScreen] = useState(selection.screen);
  const start = useRef<React.Touch | null>(null);
  const reduce = useReducedMotion();
  const slides = screensFor(project);
  const step = (delta: number) => setScreen((i) => (i + delta + slides.length) % slides.length);
  const current = slides[screen];

  return (
    <Viewer onClose={onClose} title={project.name} onStep={slides.length > 1 ? step : undefined}>
      <article className="project-detail">
        <header>
          <h2>{project.name}</h2>
          <a className="text-link" href={project.href} target="_blank" rel="noreferrer">
            {project.linkLabel ?? "Open project"} <ArrowUpRight size={17} />
          </a>
        </header>
        <a
          className="project-screen"
          href={current.src}
          target="_blank"
          rel="noreferrer"
          title="Open full-size image"
          aria-label={"Open full-size image: " + current.caption}
          onTouchStart={(e) => {
            start.current = e.touches.length === 1 ? e.touches[0] : null;
          }}
          onTouchCancel={() => {
            start.current = null;
          }}
          onTouchEnd={(e) => {
            if (!start.current || slides.length === 1) return;
            const dx = e.changedTouches[0].clientX - start.current.clientX;
            const dy = e.changedTouches[0].clientY - start.current.clientY;
            if (Math.abs(dx) > Math.max(42, Math.abs(dy) * 1.5)) step(dx < 0 ? 1 : -1);
            start.current = null;
          }}
        >
          <motion.img
            src={current.src}
            alt={current.alt}
            key={current.src}
            initial={reduce ? false : { opacity: 0.4, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
          />
        </a>
        {slides.length > 1 && (
          <div className="slide-nav">
            <span aria-live="polite">{current.caption}</span>
            <div className="proof-strip" role="group" aria-label="Project screens">
              {slides.map((slide, i) => (
                <button
                  key={slide.src}
                  aria-label={slide.caption}
                  title={slide.caption}
                  aria-pressed={i === screen}
                  onClick={() => setScreen(i)}
                >
                  <img src={slide.src} alt="" />
                </button>
              ))}
            </div>
            <span className="screen-count">
              {screen + 1} / {slides.length}
            </span>
            <Pager onStep={step} label="screen" />
          </div>
        )}
        <div className="project-info">
          <div>
            <p>{project.body}</p>
            {project.award && (
              <a className="award" href={project.award.href} target="_blank" rel="noreferrer">
                <Trophy size={16} /> {project.award.label} <ArrowUpRight size={15} />
              </a>
            )}
          </div>
          <div className="project-credit">
            <p>{project.role}</p>
            <p>{project.year}</p>
            {project.repo && (
              <a href={project.repo} className="text-link" target="_blank" rel="noreferrer">
                <FaGithub /> Source code <ArrowUpRight size={15} />
              </a>
            )}
          </div>
        </div>
        <ul className="tags">
          {project.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      </article>
    </Viewer>
  );
}

function IndexPreview({
  project,
  open,
}: {
  project: Project;
  open: (selection: Selection) => void;
}) {
  const reduce = useReducedMotion();
  return (
    <div className="index-preview">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={"Enlarge " + project.name}
        onClick={() => open({ project, screen: 0 })}
      >
        <AnimatePresence initial={false}>
          <motion.span
            key={project.name}
            className="project-image"
            data-tone={projects.indexOf(project)}
            initial={reduce ? false : { clipPath: "inset(100% 0 0 0)" }}
            animate={{ clipPath: "inset(0% 0 0 0)" }}
            exit={{ opacity: 0, transition: { delay: reduce ? 0 : 0.43, duration: 0 } }}
            transition={{ duration: reduce ? 0 : 0.42, ease: EASE }}
          >
            <motion.img
              className="interface"
              src={project.image}
              alt={project.imageAlt}
              initial={reduce ? false : { y: 32 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.54, ease: EASE }}
            />
          </motion.span>
        </AnimatePresence>
      </button>
      <div>
        <strong>{project.name}</strong>
        <span>{project.role}</span>
        <span>{project.year}</span>
      </div>
    </div>
  );
}

export function Work() {
  const reduce = useReducedMotion();
  const views = useRef<HTMLDivElement>(null);
  const [list, setList] = useState(false);
  const [selected, setSelected] = useState<Selection | null>(null);
  const [current, setCurrent] = useState(projects[2]);
  useGSAP(
    () => {
      if (list) return;
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        for (const cover of views.current!.querySelectorAll(".featured")) {
          // Move only the image plane, independently of hover and touch reveals.
          gsap.fromTo(
            cover,
            { "--shift": "-8.5%" },
            {
              "--shift": "8.5%",
              ease: "none",
              scrollTrigger: {
                trigger: cover,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        }
      });
      media.add("(hover: none) and (prefers-reduced-motion: no-preference)", () => {
        for (const cover of views.current!.querySelectorAll(".featured")) {
          gsap
            .timeline({
              defaults: { ease: "power3.out" },
              scrollTrigger: {
                trigger: cover,
                start: "center 44%",
                toggleActions: "play none none reverse",
              },
            })
            .to(cover.querySelector(".cover-art"), { scale: 1.08, duration: 0.78 }, 0)
            .to(cover.querySelector(".project-mark"), { opacity: 0, y: -16, duration: 0.32 }, 0)
            .fromTo(
              cover.querySelector(".interface"),
              { yPercent: 12, opacity: 0 },
              { yPercent: 0, opacity: 1, duration: 0.58 },
              0.13,
            );
        }
      });
    },
    { scope: views, dependencies: [list], revertOnUpdate: true },
  );
  const switchView = (next: boolean) => {
    if (next === list) return;
    setList(next);
    // Wait for the covers to move out of the way before revealing their new captions.
    if (!reduce) {
      views.current?.querySelectorAll("article > :not(.preview)").forEach((node) => {
        node.animate([{ opacity: 0 }, { opacity: 1 }], {
          delay: 225,
          duration: 180,
          fill: "backwards",
          easing: "ease-out",
        });
      });
    }
  };

  const entry = (project: Project, index: number) => (
    <Reveal className="project" key={project.name} delay={(index % 2) * 0.065}>
      <article
        data-project={project.name}
        data-tone={index}
        data-current={project === current}
        onPointerEnter={() => {
          if (index > 1 && !list) setCurrent(project);
        }}
        onFocus={() => {
          if (index > 1 && !list) setCurrent(project);
        }}
      >
        <ProjectPreview project={project} list={list} open={setSelected} />
        <h3>
          <button aria-haspopup="dialog" onClick={() => setSelected({ project, screen: 0 })}>
            {project.name}
          </button>
        </h3>
        <p className="summary">{project.summary}</p>
        <a
          className="project-out"
          target="_blank"
          rel="noreferrer"
          href={project.href}
          title={project.linkLabel ?? "Open " + project.name}
          aria-label={"Open " + project.name + (project.linkLabel ? ": " + project.linkLabel : "")}
        >
          <ArrowUpRight size={22} />
        </a>
        {project.award && (
          <a className="award" target="_blank" rel="noreferrer" href={project.award.href}>
            <Trophy size={15} /> {project.award.label} <ArrowUpRight size={14} />
          </a>
        )}
      </article>
    </Reveal>
  );
  return (
    <section className="wrap section work" id="work" aria-label="Selected work">
      <div className="section-row">
        <Heading number="01">Selected work</Heading>
        <div className="view-switch" role="group" aria-label="Project layout">
          <button
            title="Grid view"
            aria-label="Grid view"
            aria-pressed={!list}
            onClick={() => switchView(false)}
          >
            {!list && (
              <motion.span
                className="view-active"
                layoutId="view-active"
                transition={{ duration: reduce ? 0 : 0.25, ease: EASE }}
              />
            )}
            <LayoutGrid size={18} />
          </button>
          <button
            title="List view"
            aria-label="List view"
            aria-pressed={list}
            onClick={() => switchView(true)}
          >
            {list && (
              <motion.span
                className="view-active"
                layoutId="view-active"
                transition={{ duration: reduce ? 0 : 0.25, ease: EASE }}
              />
            )}
            <List size={21} />
          </button>
        </div>
      </div>
      <div className={list ? "projects list" : "projects grid"} ref={views}>
        {projects.slice(0, 2).map(entry)}
        <div className="work-index">
          <div className="index-rows">
            {projects.slice(2).map((project, i) => entry(project, i + 2))}
          </div>
          {!list && <IndexPreview project={current} open={setSelected} />}
        </div>
      </div>
      {selected && <ProjectDetails selection={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}
