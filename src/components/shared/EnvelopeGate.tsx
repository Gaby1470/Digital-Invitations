"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

type EnvelopeGateProps = {
  children: React.ReactNode;
  names?: string;
  /** Invitation primary color; the envelope is painted with it. */
  accentColor?: string;
  /** Template background; used for the backdrop when it's light enough. */
  paperColor?: string;
  date?: string;
  /** Short heading above the monogram, e.g. "¡Nos casamos!". */
  heading?: string;
  /** Photo from the invitation that peeks out of the envelope once opened. */
  imageUrl?: string;
};

type Phase = "loading" | "opening" | "open" | "leaving" | "done";

const MIN_VISIBLE_MS = 900;
const MAX_WAIT_MS = 3000;
const OPEN_DURATION_MS = 1300;
const LEAVE_DURATION_MS = 900;

const DEFAULT_ENVELOPE = "#5f7a3a";
const DEFAULT_BACKDROP = "#fbfaf7";
const GOLD = "#c9a96e";

type RGB = [number, number, number];

function parseHex(hex: string): RGB | null {
  const match = hex.trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!match) return null;
  const value = match[1].length === 3 ? match[1].split("").map((c) => c + c).join("") : match[1];
  return [0, 2, 4].map((i) => parseInt(value.slice(i, i + 2), 16)) as RGB;
}

const luminance = ([r, g, b]: RGB) => (0.299 * r + 0.587 * g + 0.114 * b) / 255;

// Mixes a color toward white (amount > 0) or black (amount < 0).
function shade(rgb: RGB, amount: number): string {
  const target = amount > 0 ? 255 : 0;
  const mixed = rgb.map((c) => Math.round(c + (target - c) * Math.abs(amount)));
  return `rgb(${mixed.join(",")})`;
}

// Gold-ish hues would make a gold seal disappear into the envelope.
function isGoldish([r, g, b]: RGB) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max === min) return false;
  let hue = max === r ? ((g - b) / (max - min)) % 6 : max === g ? (b - r) / (max - min) + 2 : (r - g) / (max - min) + 4;
  hue = (hue * 60 + 360) % 360;
  return hue >= 20 && hue <= 60;
}

function getPalette(accentColor?: string, paperColor?: string) {
  let base = parseHex(accentColor || "") ?? parseHex(DEFAULT_ENVELOPE)!;
  // Near-white primaries (e.g. ivory palettes) would make an invisible envelope; deepen them.
  if (luminance(base) > 0.82) base = base.map((c) => Math.round(c * 0.72)) as RGB;

  const paper = parseHex(paperColor || "");
  const backdrop = paper && luminance(paper) > 0.75 ? paperColor! : DEFAULT_BACKDROP;
  const lightEnvelope = luminance(base) > 0.6;
  const sealBase = isGoldish(base) ? parseHex("#6b1f2a")! : parseHex(GOLD)!;

  return {
    backdrop,
    back: shade(base, -0.22),
    liner: shade(base, 0.82),
    body: shade(base, 0),
    sides: shade(base, -0.06),
    pocket: shade(base, 0.04),
    flap: shade(base, -0.1),
    ink: lightEnvelope ? shade(base, -0.55) : shade(base, -0.35),
    seal: `radial-gradient(circle at 35% 30%, ${shade(sealBase, 0.35)}, ${shade(sealBase, 0)} 55%, ${shade(sealBase, -0.35)} 100%)`,
    sealInk: shade(sealBase, -0.45),
  };
}

// "Sofía & David" -> ["S", "D"]; "Valentina" -> ["V"]
function getInitials(names?: string): string[] {
  if (!names) return [];
  const firstLetter = (s: string) => s.match(/\p{L}/u)?.[0]?.toUpperCase();
  const parts = names.split(/\s*(?:&|\+|\/|\by\b|\band\b)\s*/i).filter(Boolean);
  const letters = (parts.length >= 2 ? parts.slice(0, 2) : [names]).map(firstLetter).filter(Boolean) as string[];
  return letters;
}

export default function EnvelopeGate({ children, names, accentColor, paperColor, date, heading, imageUrl }: EnvelopeGateProps) {
  const palette = getPalette(accentColor, paperColor);
  const initials = getInitials(names);
  const [phase, setPhase] = useState<Phase>("loading");
  const [photoFailed, setPhotoFailed] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const envelopeRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();
  const showPhoto = !!imageUrl && !photoFailed;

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
        setPhase("opening");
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
    if (phase === "opening") {
      const t = setTimeout(() => setPhase("open"), reduceMotion ? 0 : OPEN_DURATION_MS);
      return () => clearTimeout(t);
    }
    if (phase === "open") envelopeRef.current?.focus();
    if (phase === "leaving") {
      const t = setTimeout(() => setPhase("done"), reduceMotion ? 300 : LEAVE_DURATION_MS);
      return () => clearTimeout(t);
    }
  }, [phase, reduceMotion]);

  useEffect(() => {
    if (phase === "done") return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [phase]);

  const isClosed = phase === "loading";
  const isLeaving = phase === "leaving";
  const animate = !reduceMotion;
  const ease = [0.4, 0, 0.2, 1] as const;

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
            transition={{ duration: 0.6, ease: "easeInOut" }}
            className="fixed inset-0 z-[100] flex h-dvh flex-col items-center justify-center px-6"
            style={{ background: palette.backdrop }}
          >
            {/* Heading + monogram */}
            <motion.div
              className="flex flex-col items-center text-center"
              style={{ color: palette.ink }}
              animate={isLeaving && animate ? { opacity: 0, y: -20 } : { opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease }}
            >
              {heading && <p className="font-serif text-lg uppercase tracking-[0.08em] sm:text-xl">{heading}</p>}
              {initials.length > 0 && (
                <p className="mt-4 flex items-end font-serif text-6xl leading-none" aria-hidden="true">
                  <span>{initials[0]}</span>
                  {initials[1] && (
                    <>
                      <span className="mx-0.5 -mb-1 font-script text-3xl" style={{ color: GOLD }}>
                        &amp;
                      </span>
                      <span>{initials[1]}</span>
                    </>
                  )}
                </p>
              )}
              {names && (
                <p className="mt-3 max-w-[80vw] font-serif text-[11px] uppercase tracking-[0.35em]">{names}</p>
              )}
              {date && (
                <div className="mt-1.5 flex items-center gap-2 text-[10px] tracking-[0.25em]" style={{ color: GOLD }}>
                  <span className="h-px w-6" style={{ background: GOLD }} />
                  <span>{date}</span>
                  <span className="h-px w-6" style={{ background: GOLD }} />
                </div>
              )}
            </motion.div>

            {/* Envelope; flap opens upward so reserve room above it */}
            <motion.button
              ref={envelopeRef}
              type="button"
              onClick={() => phase === "open" && setPhase("leaving")}
              disabled={phase !== "open"}
              aria-label="Abrir invitación"
              className="relative mt-[calc(min(68vw,300px,38dvh)*0.42+1.5rem)] aspect-[4/3] w-[min(68vw,300px,38dvh)] rounded-sm outline-none focus-visible:ring-4 focus-visible:ring-offset-4 disabled:cursor-default"
              style={{ perspective: 1000, ["--tw-ring-color" as string]: palette.flap }}
              animate={isLeaving && animate ? { y: "40vh", opacity: 0 } : { y: 0, opacity: 1 }}
              transition={{ duration: 0.8, ease, delay: isLeaving ? 0.25 : 0 }}
            >
              {/* Inside back with paper liner */}
              <div className="absolute inset-0 rounded-sm shadow-xl" style={{ background: palette.back }} />
              <div className="absolute inset-x-[4%] top-[3%] bottom-0" style={{ background: palette.liner }} />

              {/* Contents that rise out of the envelope */}
              <motion.div
                className="pointer-events-none absolute inset-x-[6%] top-[6%] z-10 h-[88%]"
                initial={false}
                animate={
                  isLeaving && animate
                    ? { y: "-95%", opacity: 0 }
                    : isClosed || (phase === "opening" && !animate)
                      ? { y: "10%" }
                      : { y: "-42%" }
                }
                transition={{ duration: isLeaving ? 0.6 : 0.8, delay: phase === "opening" ? 0.5 : 0, ease }}
              >
                {/* Detail card behind */}
                <div
                  className="absolute right-[2%] top-[4%] flex h-[62%] w-[56%] rotate-[14deg] items-start justify-center rounded-sm bg-[#f4efe6] pl-[18%] pr-1 pt-3 text-center shadow-md"
                >
                  <p className="whitespace-nowrap font-serif text-[8px] uppercase leading-relaxed tracking-[0.12em] text-neutral-600 sm:text-[9px]">
                    Haz clic
                    <br />
                    para ver
                    <br />
                    los detalles
                  </p>
                </div>

                {/* Photo */}
                {showPhoto ? (
                  <div className="absolute left-[2%] top-0 w-[54%] -rotate-[7deg] bg-white p-1.5 pb-5 shadow-lg">
                    {/* eslint-disable-next-line @next/next/no-img-element -- user uploads may come from any host */}
                    <img
                      src={imageUrl}
                      alt=""
                      className="aspect-[4/5] w-full object-cover"
                      onError={() => setPhotoFailed(true)}
                    />
                  </div>
                ) : (
                  <div
                    className="absolute left-[2%] top-[2%] flex aspect-[4/5] w-[50%] -rotate-[7deg] items-center justify-center bg-white font-serif text-4xl shadow-lg"
                    style={{ color: palette.ink }}
                    aria-hidden="true"
                  >
                    {initials.join("")}
                  </div>
                )}

                {/* Kraft tag */}
                <div
                  className="absolute bottom-[16%] left-[40%] flex w-[34%] rotate-[10deg] flex-col items-center bg-[#e2cfae] pb-3 pt-5 text-center shadow-md"
                  style={{ clipPath: "polygon(22% 0, 78% 0, 100% 14%, 100% 100%, 0 100%, 0 14%)" }}
                >
                  <span className="absolute top-[6%] h-2 w-2 rounded-full bg-[#f4efe6] ring-1 ring-[#b59a6d]" />
                  <span className="font-script text-xl leading-5 text-neutral-800">
                    Save
                    <br />
                    the Date
                  </span>
                </div>
              </motion.div>

              {/* Front pocket: side and bottom folds */}
              <div
                className="absolute inset-0 z-20"
                style={{ background: palette.sides, clipPath: "polygon(0 0, 50% 52%, 100% 0, 100% 100%, 0 100%)" }}
              />
              <div
                className="absolute inset-0 z-20 rounded-b-sm"
                style={{
                  background: palette.pocket,
                  clipPath: "polygon(0 100%, 50% 42%, 100% 100%)",
                  filter: "drop-shadow(0 -1px 1px rgba(0,0,0,0.12))",
                }}
              />

              {/* Flap */}
              <motion.div
                className="absolute inset-x-0 top-0 h-[56%]"
                style={{
                  transformOrigin: "top center",
                  background: palette.flap,
                  clipPath: "polygon(0 0, 100% 0, 54% 96%, 50% 100%, 46% 96%)",
                }}
                initial={false}
                animate={isClosed || (phase === "opening" && !animate) ? { rotateX: 0, zIndex: 30 } : { rotateX: 180, zIndex: [30, 30, 5] }}
                transition={{ duration: animate ? 0.7 : 0, ease: "easeInOut", times: [0, 0.5, 1] }}
              />

              {/* Wax seal */}
              <motion.span
                className="absolute left-1/2 top-[56%] z-40 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-serif text-lg shadow-md"
                style={{ background: palette.seal, color: palette.sealInk }}
                aria-hidden="true"
                initial={false}
                animate={isClosed ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.3 }}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-black/15">
                  {initials.join("")}
                </span>
              </motion.span>
            </motion.button>

            <motion.p
              className="mt-8 h-5 font-serif text-sm text-neutral-600"
              style={{ color: palette.ink }}
              role="status"
              aria-live="polite"
              animate={phase === "open" && animate ? { opacity: [0.55, 1, 0.55] } : { opacity: isLeaving ? 0 : 1 }}
              transition={phase === "open" ? { duration: 1.8, repeat: Infinity } : { duration: 0.3 }}
            >
              {isClosed ? "Cargando invitación…" : phase === "open" ? "¡Haz clic en el sobre!" : ""}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
