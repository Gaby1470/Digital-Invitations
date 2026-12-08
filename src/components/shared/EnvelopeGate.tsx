"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

type EnvelopeGateProps = {
  children: React.ReactNode;
  names?: string;
  accentColor?: string;
  /** Template background; tints the envelope paper so it matches the invitation. */
  paperColor?: string;
  date?: string;
};

type Phase = "loading" | "ready" | "opening" | "done";

const MIN_VISIBLE_MS = 900;
const MAX_WAIT_MS = 3000;
const OPEN_DURATION_MS = 1500;

const DEFAULT_PAPER = "#efe6d8";

function parseHex(hex: string): [number, number, number] | null {
  const match = hex.trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!match) return null;
  const value = match[1].length === 3 ? match[1].split("").map((c) => c + c).join("") : match[1];
  return [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16)) as [number, number, number];
}

// Mixes a color toward white (amount > 0) or black (amount < 0).
function shade(rgb: [number, number, number], amount: number): string {
  const target = amount > 0 ? 255 : 0;
  const mixed = rgb.map((c) => Math.round(c + (target - c) * Math.abs(amount)));
  return `rgb(${mixed.join(",")})`;
}

// Dark or saturated template backgrounds would make a gloomy envelope; fall back to classic cream.
function getPaperPalette(paperColor?: string) {
  const parsed = parseHex(paperColor || "") ?? parseHex(DEFAULT_PAPER)!;
  const [r, g, b] = parsed;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const base = luminance > 0.75 ? parsed : parseHex(DEFAULT_PAPER)!;
  return {
    background: `radial-gradient(circle at 50% 40%, ${shade(base, 0.6)} 0%, ${shade(base, -0.04)} 100%)`,
    body: shade(base, -0.06),
    pocket: shade(base, 0.25),
    flap: shade(base, -0.12),
  };
}

export default function EnvelopeGate({ children, names, accentColor, paperColor, date }: EnvelopeGateProps) {
  const paper = getPaperPalette(paperColor);
  const [phase, setPhase] = useState<Phase>("loading");
  const contentRef = useRef<HTMLDivElement>(null);
  const sealRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();
  const accent = accentColor || "#b08d57";
  const initial = (names || "").trim().charAt(0).toUpperCase();

  // Ready once the cover image and fonts have loaded (or the timeout hits)
  useEffect(() => {
    if (phase !== "loading") return;

    const start = performance.now();
    let fontsReady = false;
    let timer: ReturnType<typeof setTimeout>;
    let cancelled = false;

    document.fonts?.ready.then(() => {
      fontsReady = true;
    });
    if (!document.fonts) fontsReady = true;

    const check = () => {
      if (cancelled) return;
      const elapsed = performance.now() - start;
      const cover = Array.from(contentRef.current?.querySelectorAll("img") ?? []).find(
        (img) => img.getBoundingClientRect().top < window.innerHeight && img.getBoundingClientRect().width > window.innerWidth * 0.5
      );
      const imagesReady = !cover || cover.complete;

      if (elapsed >= MAX_WAIT_MS || (elapsed >= MIN_VISIBLE_MS && fontsReady && imagesReady)) {
        setPhase("ready");
      } else {
        timer = setTimeout(check, 120);
      }
    };
    check();

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [phase]);

  useEffect(() => {
    if (phase === "ready") sealRef.current?.focus();
  }, [phase]);

  useEffect(() => {
    if (phase !== "opening") return;
    const t = setTimeout(() => setPhase("done"), reduceMotion ? 500 : OPEN_DURATION_MS);
    return () => clearTimeout(t);
  }, [phase, reduceMotion]);

  useEffect(() => {
    if (phase === "done") return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [phase]);

  const isOpen = phase === "opening";
  const isReady = phase === "ready";

  return (
    <>
      <div ref={contentRef}>{children}</div>

      <AnimatePresence>
        {phase !== "done" && (
          <motion.div
            key="envelope-gate"
            role="dialog"
            aria-modal="true"
            aria-label="Invitación"
            initial={false}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: "easeInOut" }}
            className="fixed inset-0 z-[100] flex h-dvh flex-col items-center justify-center gap-10 px-6"
            style={{ background: paper.background }}
          >
            <div className="relative aspect-[4/3] w-[min(82vw,380px)]" style={{ perspective: 1200 }}>
              {/* Back of the envelope */}
              <div className="absolute inset-0 rounded-md shadow-xl" style={{ background: paper.body }} />

              {/* Letter */}
              <motion.div
                className="absolute inset-x-[7%] top-[8%] z-10 flex h-[78%] flex-col items-center justify-center rounded-sm bg-white px-4 text-center shadow-md"
                animate={isOpen && !reduceMotion ? { y: "-38%" } : { y: 0 }}
                transition={{ duration: 0.7, delay: isOpen ? 0.55 : 0, ease: "easeInOut" }}
              >
                <p className="font-serif text-[11px] uppercase tracking-[0.35em] text-neutral-500">
                  Estás invitado
                </p>
                {names && (
                  <p className="mt-3 line-clamp-2 font-script text-2xl text-neutral-800">{names}</p>
                )}
                {date && (
                  <p className="mt-2 font-serif text-xs uppercase tracking-[0.2em] text-neutral-500">{date}</p>
                )}
              </motion.div>

              {/* Front pocket */}
              <div
                className="absolute inset-0 z-20 rounded-md"
                style={{
                  background: paper.pocket,
                  clipPath: "polygon(0 0, 50% 56%, 100% 0, 100% 100%, 0 100%)",
                  filter: "drop-shadow(0 -1px 1px rgba(0,0,0,0.08))",
                }}
              />

              {/* Flap */}
              <motion.div
                className="absolute inset-x-0 top-0 h-[56%]"
                style={{ transformOrigin: "top center", background: paper.flap, clipPath: "polygon(0 0, 100% 0, 50% 100%)" }}
                animate={
                  isOpen && !reduceMotion
                    ? { rotateX: 180, zIndex: [30, 30, 5] }
                    : { rotateX: 0, zIndex: 30 }
                }
                transition={{ duration: 0.7, ease: "easeInOut", times: [0, 0.5, 1] }}
              />

              {/* Seal */}
              <motion.button
                ref={sealRef}
                type="button"
                onClick={() => isReady && setPhase("opening")}
                disabled={!isReady}
                aria-label="Abrir invitación"
                className="absolute left-1/2 top-[56%] z-40 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-serif text-2xl text-white shadow-lg outline-none focus-visible:ring-4 focus-visible:ring-white/70 disabled:cursor-default"
                style={{ background: `radial-gradient(circle at 35% 30%, ${accent}, ${accent}cc 70%, #00000040)` }}
                animate={
                  isOpen
                    ? { opacity: 0, scale: 0.6 }
                    : isReady && !reduceMotion
                      ? { opacity: 1, scale: [1, 1.08, 1] }
                      : { opacity: 1, scale: 1 }
                }
                transition={
                  isReady && !isOpen
                    ? { duration: 1.6, repeat: Infinity, ease: "easeInOut" }
                    : { duration: 0.3 }
                }
              >
                {initial}
              </motion.button>
            </div>

            <p
              className="h-5 font-serif text-xs uppercase tracking-[0.3em] text-neutral-600"
              role="status"
              aria-live="polite"
            >
              {phase === "loading" ? "Preparando tu invitación…" : isReady ? "Toca para abrir" : ""}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
