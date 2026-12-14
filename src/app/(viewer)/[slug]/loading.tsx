// Neutral stand-in for EnvelopeGate's closed envelope; the real one is tinted once invitation data loads
export default function Loading() {
  return (
    <div
      className="fixed inset-0 z-[100] flex h-dvh flex-col items-center justify-center px-6"
      style={{ background: "#fbfaf7" }}
      role="status"
      aria-live="polite"
    >
      <div className="relative mt-[calc(min(68vw,300px,38dvh)*0.42+1.5rem)] aspect-[4/3] w-[min(68vw,300px,38dvh)] animate-pulse">
        <div className="absolute inset-0 rounded-sm shadow-xl" style={{ background: "#d9d4ca" }} />
        <div
          className="absolute inset-0"
          style={{ background: "#e4dfd6", clipPath: "polygon(0 0, 50% 52%, 100% 0, 100% 100%, 0 100%)" }}
        />
        <div
          className="absolute inset-x-0 top-0 h-[56%]"
          style={{ background: "#cfc9bd", clipPath: "polygon(0 0, 100% 0, 54% 96%, 50% 100%, 46% 96%)" }}
        />
        <div
          className="absolute left-1/2 top-[56%] h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-md"
          style={{ background: "radial-gradient(circle at 35% 30%, #e3d2b0, #c9a96e 55%, #8a6f40 100%)" }}
        />
      </div>
      <p className="mt-8 font-serif text-sm text-neutral-600">Cargando invitación…</p>
    </div>
  );
}
