import { useEffect, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { personalArchive } from "./content";
import "./recordings.css";

// RMS envelope sampled from the two recordings, so the timeline can render before audio loads.
const recordings = [
  {
    title: "Clair de Lune",
    credit: "Piano, age 15",
    art: personalArchive.childhoodPiano.image,
    src: "/personal/archive/clair-de-lune.m4a",
    duration: 44.372,
    peaks: [
      2, 36, 28, 31, 61, 54, 52, 61, 71, 64, 58, 85, 64, 53, 50, 67, 55, 56, 71, 75, 59, 77, 82, 81,
      87, 84, 86, 88, 84, 77, 89, 79, 100, 80, 76, 84, 60, 58, 48, 57, 72, 57, 57, 54, 65, 72, 63,
      54, 47, 76, 68, 67, 62, 66, 67, 72, 59, 42, 39, 43, 54, 73, 71, 67, 61, 76, 70, 75, 51, 56,
      62, 68, 63, 45, 49, 57, 47, 45, 45, 57, 65, 69, 57, 60, 70, 73, 58, 61, 66, 71, 60, 57, 69,
      72, 60, 74, 67, 70, 51, 55, 62, 51, 37, 46, 51, 54, 57, 61, 61, 59, 67, 66, 62, 64, 56, 48,
      52, 44, 53, 52, 67, 73, 63, 72, 66, 69, 75, 77,
    ],
  },
  {
    title: "By the lake",
    credit: "Guitar with my dad, 2025",
    art: personalArchive.guitarWithDad.poster,
    src: "/personal/archive/guitar-with-dad.m4a",
    duration: 7.807,
    peaks: [
      34, 73, 70, 58, 75, 73, 68, 75, 92, 69, 70, 55, 59, 100, 93, 65, 66, 76, 63, 75, 74, 54, 55,
      47, 40, 44, 50, 50, 83, 81, 53, 89, 88, 57, 45, 38, 50, 54, 60, 64, 61, 60, 48, 85, 74, 61,
      46, 43, 46, 82, 67, 64, 73, 52, 53, 95, 73, 52, 39, 28, 50, 55, 57, 60, 66, 48, 95, 67, 44,
      48, 48, 44, 48, 49, 47, 76, 64, 51, 68, 53, 38, 42, 41, 50, 52, 52, 72, 60, 58, 67, 57, 49,
      52, 45, 41, 55, 57, 46, 64, 53, 44, 73, 66, 60, 58, 52, 52, 59, 59, 46, 73, 73, 47, 61, 58,
      50, 43, 43, 43, 43, 44, 42, 51, 33, 44, 52, 47, 34,
    ],
  },
];

function time(seconds: number) {
  return "0:" + Math.round(seconds).toString().padStart(2, "0");
}

export function Recordings() {
  const audio = useRef<HTMLAudioElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const [remote, setRemote] = useState<HTMLElement | null>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState(false);
  const track = recordings[index];
  const progress = Math.min(elapsed / track.duration, 1);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        // A pause away from the player must leave the resume button within reach.
        setRemote(
          !entry.isIntersecting && !audio.current?.paused
            ? document.getElementById("record-slot")
            : null,
        );
      },
      { rootMargin: "-88px 0px 0px" },
    );
    observer.observe(controls.current!);
    const stopForVideo = (event: Event) => {
      if (event.target instanceof HTMLVideoElement) {
        audio.current?.pause();
        setRemote(null);
      }
    };
    document.addEventListener("play", stopForVideo, true);
    return () => {
      observer.disconnect();
      document.removeEventListener("play", stopForVideo, true);
    };
  }, []);

  const play = async () => {
    const player = audio.current!;
    if (player.error) player.load();
    setError(false);
    try {
      await player.play();
    } catch (err) {
      if (!(err instanceof DOMException && err.name === "AbortError")) setError(true);
    }
  };
  const change = (delta: number) => {
    const player = audio.current!;
    const next = (index + recordings.length + delta) % recordings.length;
    const resume = !player.paused;
    // Commit the new source before play() while still inside the tap on iOS.
    flushSync(() => {
      setIndex(next);
      setElapsed(0);
      setError(false);
    });
    if (resume) void play();
  };
  const toggle = () => (audio.current?.paused ? void play() : audio.current?.pause());
  const action = playing ? "Pause" : "Play";
  const Icon = playing ? Pause : Play;

  return (
    <section className="recordings" aria-label="Home recordings" data-playing={playing}>
      <audio
        ref={audio}
        preload="none"
        src={track.src}
        onTimeUpdate={(e) => setElapsed(e.currentTarget.currentTime)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setRemote(null);
        }}
        onError={() => setError(true)}
      />
      {remote &&
        createPortal(
          <button
            type="button"
            className="mini-record"
            onClick={toggle}
            aria-label={action + " recording: " + track.title}
            title={action + " " + track.title}
          >
            <Icon size={15} fill="currentColor" />
            <span>{track.title}</span>
          </button>,
          remote,
        )}
      <div className="record-sleeve" aria-hidden="true">
        <div className="vinyl" />
        <img key={track.src} src={track.art} alt="" loading="lazy" />
      </div>
      <div className="record-title" aria-live="polite">
        <h3>{track.title}</h3>
        <p>{error ? "Couldn’t play this recording." : track.credit}</p>
      </div>
      <div className="record-controls" ref={controls}>
        <button
          type="button"
          aria-label="Previous recording"
          title="Previous recording"
          onClick={() => change(-1)}
        >
          <SkipBack size={17} fill="currentColor" />
        </button>
        <button
          type="button"
          className="record-toggle"
          aria-label={action + " " + track.title}
          onClick={toggle}
        >
          <Icon size={19} fill="currentColor" />
        </button>
        <button
          type="button"
          aria-label="Next recording"
          title="Next recording"
          onClick={() => change(1)}
        >
          <SkipForward size={17} fill="currentColor" />
        </button>
      </div>
      <div className="record-timeline">
        <span>{time(elapsed)}</span>
        <div className="waveform">
          <svg viewBox="0 0 512 100" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="played" gradientUnits="userSpaceOnUse" x2="512">
                <stop offset={progress} stopColor="var(--blue)" />
                <stop offset={progress} stopColor="#b2b7c2" />
              </linearGradient>
            </defs>
            <g fill="url(#played)">
              {track.peaks.map((peak, i) => (
                <rect key={i} x={i * 4} y={50 - peak / 2} width="2.4" height={peak} rx="1.2" />
              ))}
            </g>
          </svg>
          <input
            type="range"
            min={0}
            max={track.duration}
            step="0.1"
            value={elapsed}
            aria-label={"Seek " + track.title}
            aria-valuetext={time(elapsed) + " of " + time(track.duration)}
            onChange={(event) => {
              const value = event.currentTarget.valueAsNumber;
              audio.current!.currentTime = value;
              setElapsed(value);
            }}
          />
        </div>
        <span>{time(track.duration)}</span>
      </div>
    </section>
  );
}
