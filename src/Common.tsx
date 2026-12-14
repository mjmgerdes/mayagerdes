import { ArrowUp, ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight, Menu, X } from "lucide-react";
import { FaGithub, FaLinkedin, FaXTwitter } from "react-icons/fa6";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { links } from "./content";

export const EASE = [0.22, 1, 0.36, 1] as const;

export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px 40px" }}
      transition={{ duration: reduce ? 0 : 0.62, delay: reduce ? 0 : delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function PortfolioMark() {
  return <img src="/favicon-blue.svg?v=3" width="34" height="34" alt="" />;
}

const navItems = [
  { label: "Work", id: "work" },
  { label: "Experience", id: "experience" },
  { label: "About", id: "about" },
  { label: "Personal", id: "personal" },
];

export function SiteNav({ page = "home" }: { page?: "home" | "personal" | "resume" }) {
  const [active, setActive] = useState<string>("");
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);
  const home = page === "home";

  useEffect(() => {
    const update = () => {
      if (
        home &&
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1
      ) {
        setActive("personal");
        return;
      }
      const section = navItems.find(({ id }) => {
        const bounds = document.getElementById(id)?.getBoundingClientRect();
        return bounds && bounds.top <= 135 && bounds.bottom > 135;
      });
      setActive(home ? (section?.id ?? "") : page);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [home, page]);

  useEffect(() => {
    if (!open) return;
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menu.current?.focus();
      }
    };
    const outside = (e: Event) => {
      if (!nav.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);

  return (
    <nav className="site-nav" ref={nav} aria-label="Main">
      <div className="wrap nav-bar">
        <a
          className="brand"
          aria-label="Maya Gerdes home"
          href={home ? "#top" : "/"}
          onClick={() => setOpen(false)}
        >
          <PortfolioMark />
        </a>
        <button
          ref={menu}
          className="menu-button"
          type="button"
          aria-controls="nav-links"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <div className={open ? "nav-links is-open" : "nav-links"} id="nav-links">
          {navItems.map(({ id, label }) => (
            <a
              key={id}
              href={(home ? "#" : "/#") + id}
              aria-current={active === id ? "location" : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          ))}
        </div>
        <a
          href="/resume"
          className="resume-link"
          aria-current={page === "resume" ? "page" : undefined}
        >
          Resume <ArrowUpRight size={17} />
        </a>
      </div>
    </nav>
  );
}

export function SocialLinks() {
  return (
    <div className="socials">
      <a
        aria-label="LinkedIn"
        title="LinkedIn"
        href={links.linkedin}
        target="_blank"
        rel="noreferrer"
      >
        <FaLinkedin />
      </a>
      <a aria-label="GitHub" title="GitHub" href={links.github} target="_blank" rel="noreferrer">
        <FaGithub />
      </a>
      <a
        aria-label="X / Twitter"
        title="X / Twitter"
        href={links.x}
        target="_blank"
        rel="noreferrer"
      >
        <FaXTwitter />
      </a>
    </div>
  );
}

export function Heading({ children, number }: { children: ReactNode; number?: string }) {
  return (
    <h2 className="heading">
      {children}
      {number && <sup aria-hidden="true">({number})</sup>}
    </h2>
  );
}

export function Pager({
  onStep,
  label,
  atStart,
  atEnd,
}: {
  onStep: (delta: number) => void;
  label: string;
  atStart?: boolean;
  atEnd?: boolean;
}) {
  return (
    <div className="pager">
      <button
        type="button"
        disabled={atStart}
        aria-label={"Previous " + label}
        onClick={() => onStep(-1)}
      >
        <ChevronLeft size={19} />
      </button>
      <button type="button" disabled={atEnd} aria-label={"Next " + label} onClick={() => onStep(1)}>
        <ChevronRight size={19} />
      </button>
    </div>
  );
}

export function Viewer({
  children,
  title,
  onClose,
  onStep,
}: {
  children: ReactNode;
  title: string;
  onClose: () => void;
  onStep?: (delta: number) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const reduce = useReducedMotion();
  useLayoutEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-label={title}
      data-lenis-prevent=""
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={(event) => {
        if (event.target instanceof HTMLVideoElement) return;
        if (event.key === "ArrowRight") onStep?.(1);
        if (event.key === "ArrowLeft") onStep?.(-1);
      }}
    >
      <motion.div
        className="viewer"
        initial={reduce ? false : { y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ ease: EASE, duration: 0.35 }}
      >
        <button className="close-button" aria-label="Close" onClick={onClose}>
          <X size={22} />
        </button>
        {children}
      </motion.div>
    </dialog>
  );
}

export function BackLink() {
  return (
    <a className="text-link" href="/">
      <ArrowLeft size={16} /> Main portfolio
    </a>
  );
}

export function Footer() {
  return (
    <footer className="wrap site-footer" id="contact">
      <a className="contact-address" href={links.email}>
        mjgerdes@umich.edu <ArrowUpRight />
      </a>
      <div className="footer-line">
        <a className="brand" href="#top" aria-label="Maya Gerdes, back to top">
          <PortfolioMark />
        </a>
        <SocialLinks />
        <a className="text-link" href="#top">
          Back to top <ArrowUp size={16} />
        </a>
      </div>
    </footer>
  );
}
