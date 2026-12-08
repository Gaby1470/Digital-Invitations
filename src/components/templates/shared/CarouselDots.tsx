"use client";

import { RefObject, useEffect, useState } from "react";

type CarouselDotsProps = {
  /** The horizontally scrolling element whose direct children are the slides. */
  containerRef: RefObject<HTMLElement | null>;
  count: number;
  color?: string;
  className?: string;
};

export function CarouselDots({ containerRef, count, color = "#171717", className = "" }: CarouselDotsProps) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const update = () => {
      const center = container.scrollLeft + container.clientWidth / 2;
      const slides = Array.from(container.children) as HTMLElement[];
      let closest = 0;
      let closestDistance = Infinity;
      slides.forEach((slide, index) => {
        const distance = Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - center);
        if (distance < closestDistance) {
          closestDistance = distance;
          closest = index;
        }
      });
      setActive(Math.min(closest, count - 1));
    };

    container.addEventListener("scroll", update, { passive: true });
    return () => container.removeEventListener("scroll", update);
  }, [containerRef, count]);

  if (count < 2) return null;

  const goTo = (index: number) => {
    const slide = containerRef.current?.children[index] as HTMLElement | undefined;
    slide?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  };

  return (
    <div className={`flex items-center justify-center gap-1 ${className}`} role="tablist" aria-label="Fotos">
      {Array.from({ length: count }, (_, index) => (
        <button
          key={index}
          type="button"
          role="tab"
          aria-selected={index === active}
          aria-label={`Foto ${index + 1} de ${count}`}
          onClick={() => goTo(index)}
          className="flex h-8 min-w-6 items-center justify-center"
        >
          <span
            className="block h-2 rounded-full transition-all duration-300"
            style={{ width: index === active ? 20 : 8, backgroundColor: color, opacity: index === active ? 1 : 0.3 }}
          />
        </button>
      ))}
    </div>
  );
}

export default CarouselDots;
