"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";

type MapEmbedProps = {
  src: string;
  className?: string;
  accentColor?: string;
  title?: string;
};

// A live Google Map costs ~1 MB and several requests, so it only loads when the guest asks for it.
// Fills its parent; give the wrapper a size (e.g. aspect-[4/3]).
export function MapEmbed({ src, className = "", accentColor, title = "Mapa de la ubicación" }: MapEmbedProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  if (!src) return null;

  if (isLoaded) {
    return <iframe src={src} title={title} className={`h-full w-full border-0 ${className}`} allowFullScreen />;
  }

  return (
    <button
      type="button"
      onClick={() => setIsLoaded(true)}
      className={`group relative flex h-full w-full flex-col items-center justify-center gap-3 overflow-hidden ${className}`}
      style={{ backgroundColor: accentColor ? `${accentColor}12` : "rgba(0,0,0,0.04)" }}
      aria-label="Mostrar mapa"
    >
      <span
        aria-hidden
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,0,0,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.06) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      <span
        className="relative flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-md transition-transform group-active:scale-95"
        style={{ color: accentColor || "#374151" }}
      >
        <MapPin className="h-6 w-6" />
      </span>
      <span className="relative inline-flex min-h-11 items-center rounded-full bg-white px-5 text-sm font-semibold text-neutral-800 shadow-sm">
        Ver mapa
      </span>
    </button>
  );
}

export default MapEmbed;
