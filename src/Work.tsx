import { useState } from "react";
import { ArrowUpRight, LayoutGrid, List, Plus, Trophy } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import { motion, useReducedMotion } from "framer-motion";
import { EASE, Heading, Pager, Reveal, Viewer } from "./Common";
import { personalArchive, projects, type Project } from "./content";

function ProjectImage({ project }: { project: Project }) {
  const isFounder = project.name === "Praxigen";
  const isRelage = project.name === "Relage";
  return (
    <span className="project-image">
      {isFounder && (
        <>
          <img className="cover-art" src="/projects/praxigen-glass.webp" alt="" />
          <span className="praxi-mark">
            <img src="/logos/praxigen.png" alt="" /> Praxigen
          </span>
        </>
      )}
      {isRelage && (
        <>
          <img
            className="cover-art"
            src={personalArchive.hackathon.image}
            alt={personalArchive.hackathon.imageAlt}
          />
          <span className="relage-mark">
            <img src="/projects/relage-intro.webp" alt="Relage" />
          </span>
        </>
      )}
      <img
        className="interface"
        src={project.image}
        alt={project.imageAlt}
        loading={isFounder || isRelage ? "eager" : "lazy"}
      />
      <span className="open-hint">
        <Plus size={20} />
      </span>
    </span>
  );
}

function ProjectDetails({ project, onClose }: { project: Project; onClose: () => void }) {
  const [screen, setScreen] = useState(0);
  const reduce = useReducedMotion();
  const slides = [
    {
      src: project.image,
      alt: project.imageAlt,
      caption: project.name === "Praxigen" ? "Case queue" : "Product interface",
    },
    ...(project.slides ?? []),
  ];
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
            <span aria-live="polite">
              {screen + 1} / {slides.length} &nbsp; {current.caption}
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

export function Work() {
  const [list, setList] = useState(false);
  const [selected, setSelected] = useState<Project | null>(null);

  return (
    <section className="wrap section work" id="work" aria-label="Selected work">
      <div className="section-row">
        <Heading number="01">Selected work</Heading>
        <div className="view-switch" role="group" aria-label="Project layout">
          <button
            title="Grid view"
            aria-label="Grid view"
            aria-pressed={!list}
            onClick={() => setList(false)}
          >
            <LayoutGrid size={18} />
          </button>
          <button
            title="List view"
            aria-label="List view"
            aria-pressed={list}
            onClick={() => setList(true)}
          >
            <List size={21} />
          </button>
        </div>
      </div>
      <div className={list ? "projects list" : "projects grid"}>
        {projects.map((project, index) => (
          <Reveal className="project" key={project.name} delay={(index % 2) * 0.065}>
            <article data-project={project.name} data-tone={index}>
              <button
                className="preview"
                onClick={() => setSelected(project)}
                aria-label={"Preview " + project.name}
                aria-haspopup="dialog"
              >
                <ProjectImage project={project} />
              </button>
              <h3>
                <button aria-haspopup="dialog" onClick={() => setSelected(project)}>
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
        ))}
      </div>
      {selected && <ProjectDetails project={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}
