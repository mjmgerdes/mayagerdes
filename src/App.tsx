import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Download } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Lenis from "lenis";
import {
  experiences,
  experienceTabs,
  links,
  resumeExperience,
  resumeLeadership,
  resumeSkills,
  type ExperienceCategory,
  type ExperienceItem,
  type ResumeEntry,
} from "./content";
import { BackLink, EASE, Footer, Heading, Reveal, SiteNav } from "./Common";
import { Intro } from "./Intro";
import { Cortex } from "./Cortex";
import { Work } from "./Work";
import { AboutPhotos, PersonalPage, PersonalSection } from "./Personal";

function LogoMark({ logo }: { logo: ExperienceItem["logo"] }) {
  return (
    <div className={`logo-mark${logo.image ? " has-image" : ""}`} aria-label={logo.alt}>
      {logo.image ? <img src={logo.image} alt="" /> : <span>{logo.text}</span>}
    </div>
  );
}

function ExperienceLedger() {
  const reduceMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<ExperienceCategory>("Work");
  const items = useMemo(
    () => experiences.filter((experience) => experience.category === activeTab),
    [activeTab],
  );

  return (
    <section id="experience" className="wrap section">
      <div className="section-row">
        <Heading number="02">Experience</Heading>
        <div className="experience-controls" role="tablist" aria-label="Experience filters">
          {experienceTabs.map((tab, index) => (
            <button
              type="button"
              role="tab"
              id={`experience-tab-${index}`}
              aria-controls="experience-panel"
              tabIndex={tab === activeTab ? 0 : -1}
              aria-selected={tab === activeTab}
              className={tab === activeTab ? "active" : ""}
              key={tab}
              onClick={() => setActiveTab(tab)}
              onKeyDown={(event) => {
                const last = experienceTabs.length - 1;
                const next =
                  event.key === "ArrowRight"
                    ? (index + 1) % experienceTabs.length
                    : event.key === "ArrowLeft"
                      ? (index + last) % experienceTabs.length
                      : event.key === "Home"
                        ? 0
                        : event.key === "End"
                          ? last
                          : null;
                if (next === null) return;
                event.preventDefault();
                setActiveTab(experienceTabs[next]);
                document.getElementById(`experience-tab-${next}`)?.focus();
              }}
            >
              {tab === activeTab ? (
                <motion.span
                  className="experience-tab-active"
                  layoutId="experience-tab-active"
                  transition={
                    reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }
                  }
                />
              ) : null}
              <span>{tab}</span>
            </button>
          ))}
        </div>
      </div>
      <motion.div
        className="experience-list"
        id="experience-panel"
        role="tabpanel"
        aria-labelledby={`experience-tab-${experienceTabs.indexOf(activeTab)}`}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {items.map((experience) => (
            <motion.article
              className="experience-item"
              layout={reduceMotion ? false : "position"}
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: reduceMotion ? 0 : 0.3, ease: EASE }}
              key={`${experience.org}-${experience.title}`}
            >
              <LogoMark logo={experience.logo} />
              <div className="experience-role">
                <h3>{experience.title}</h3>
                <p>{experience.org}</p>
              </div>
              <p className="experience-summary">{experience.summary}</p>
              <time>{experience.date}</time>
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="wrap section">
      <div className="section-row">
        <Heading number="03">About</Heading>
        <a className="text-link" href="/resume">
          Resume <ArrowUpRight size={17} />
        </a>
      </div>
      <div className="about-layout">
        <AboutPhotos />
        <Reveal className="about-copy">
          <h3>
            I love learning problems deeply and building solutions. Neuroscience, cognition, tech,
            and entrepreneurship.
          </h3>
          <p>
            At Michigan, I study Biopsychology, Cognition, and Neuroscience alongside
            entrepreneurship and business. I move between research, product, and company-building.
          </p>
          <p>
            I study neuroscience because I like problems that demand rigor and humility. Building
            products gives me a way to turn that curiosity into something people can use.
          </p>
          <p>
            Outside work, I play guitar and piano, DJ, play pickleball, and keep a running list of
            questions about sleep, behavior, and the brain.
          </p>
          <dl className="about-facts">
            <div>
              <dt>Study</dt>
              <dd>Neuroscience + business, University of Michigan ’28</dd>
            </div>
            <div>
              <dt>Interests</dt>
              <dd>Genetics + consciousness + tech</dd>
            </div>
            <div>
              <dt>Recognition</dt>
              <dd>
                3.96 GPA, William J. Branstrom Award, James B. Angell Scholar, and Phi Kappa Phi.
              </dd>
            </div>
            <div>
              <dt>Focus</dt>
              <dd>Clinical workflows, healthcare products, research, and go-to-market.</dd>
            </div>
          </dl>
        </Reveal>
      </div>
    </section>
  );
}

function PortfolioHome() {
  return (
    <main id="top">
      <a className="skip-link" href="#work">
        Skip to selected work
      </a>
      <SiteNav />
      <Intro />
      <Work />
      <aside id="neuroscience" className="wrap thesis" aria-label="Neuroscience and design">
        <Reveal className="thesis-copy">
          <blockquote>
            I am drawn to the point where a complex system becomes an <em>ordinary human task.</em>
          </blockquote>
          <p>That is where design, judgment, and the quality of the next action matter most.</p>
        </Reveal>
        <Cortex />
      </aside>
      <ExperienceLedger />
      <About />
      <PersonalSection />
      <Footer />
    </main>
  );
}

function ResumeEntryList({ entries }: { entries: ResumeEntry[] }) {
  return (
    <div className="resume-entry-list">
      {entries.map((entry, index) => (
        <article className="resume-entry" key={`${entry.organization}-${entry.role}`}>
          <span className="resume-entry-number">{String(index + 1).padStart(2, "0")}</span>
          <div className="resume-entry-main">
            <h3>{entry.organization}</h3>
            <p>{entry.role}</p>
          </div>
          <div className="resume-entry-meta">
            <span>{entry.location}</span>
            <time>{entry.date}</time>
          </div>
          <ul>
            {entry.bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}

function ResumePage() {
  return (
    <main className="resume-page" id="top">
      <SiteNav page="resume" />

      <header className="resume-hero">
        <div className="resume-hero-inner">
          <div>
            <BackLink />
            <p className="resume-kicker">Maya Gerdes / 2026</p>
            <h1>
              Resume<em>.</em>
            </h1>
          </div>
          <div className="resume-hero-summary">
            <p>
              Founder, product builder, and neuroscience student working across healthcare,
              research, and emerging technology.
            </p>
            <a
              className="resume-download"
              href="/Maya-Gerdes-Resume.pdf"
              download="Maya_Gerdes_Resume_2026.pdf"
            >
              Download PDF <Download size={17} />
            </a>
          </div>
        </div>
      </header>

      <div className="resume-contact-row">
        <a href={links.email}>mjgerdes@umich.edu</a>
        <a href="tel:+19736341419">+1 973 634 1419</a>
        <a href={links.linkedin} target="_blank" rel="noreferrer">
          LinkedIn <ArrowUpRight size={13} />
        </a>
        <span>Ann Arbor / New York</span>
      </div>

      <div className="resume-document">
        <section className="resume-section">
          <div className="resume-section-label">
            <span>01</span>
            <h2>Education</h2>
          </div>
          <div className="resume-education">
            <div className="resume-education-heading">
              <div>
                <h3>University of Michigan</h3>
                <p>B.S. in Biopsychology, Cognition, and Neuroscience · Honors</p>
              </div>
              <div>
                <span>Ann Arbor, MI</span>
                <time>Expected May 2028</time>
              </div>
            </div>
            <p className="resume-education-detail">
              GPA 3.96 / 4.00 · Minors in Entrepreneurship and Business (Ross)
            </p>
            <div className="resume-facts">
              <div>
                <span>Coursework</span>
                <p>Calculus I-III, Programming & OOP, Statistics, Honors Physics I/II</p>
              </div>
              <div>
                <span>Honors</span>
                <p>Branstrom Prize, Angell Scholar, Phi Kappa Phi, Nu Rho Psi</p>
              </div>
              <div>
                <span>Programs</span>
                <p>Ballard, MCombinator, UStart</p>
              </div>
              <div>
                <span>Awards</span>
                <p>a16z Build & Pitch, Google DeepMind NYC, UStart Demo Day</p>
              </div>
            </div>
          </div>
        </section>

        <section className="resume-section">
          <div className="resume-section-label">
            <span>02</span>
            <h2>Professional experience</h2>
          </div>
          <ResumeEntryList entries={resumeExperience} />
        </section>

        <section className="resume-section">
          <div className="resume-section-label">
            <span>03</span>
            <h2>Leadership</h2>
          </div>
          <ResumeEntryList entries={resumeLeadership} />
        </section>

        <section className="resume-section">
          <div className="resume-section-label">
            <span>04</span>
            <h2>Additional</h2>
          </div>
          <div className="resume-skills">
            {resumeSkills.map((skill) => (
              <div key={skill.label}>
                <span>{skill.label}</span>
                <p>{skill.value}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <footer className="resume-footer">
        <div>
          <span>Official copy</span>
          <p>One-page PDF, ready for applications.</p>
        </div>
        <a href="/Maya-Gerdes-Resume.pdf" download="Maya_Gerdes_Resume_2026.pdf">
          Download resume <Download size={17} />
        </a>
      </footer>
    </main>
  );
}

function App() {
  const path = window.location.pathname.replace(/\/$/, "");
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const lenis = new Lenis({
      autoRaf: true,
      anchors: { duration: 0.86 },
      lerp: 0.13,
      allowNestedScroll: true,
    });
    return () => lenis.destroy();
  }, [reduce]);

  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    if (!target) return;
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled) target.scrollIntoView({ behavior: "instant" });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (path === "/me") return <PersonalPage />;
  if (path === "/resume") return <ResumePage />;
  return <PortfolioHome />;
}

export default App;
