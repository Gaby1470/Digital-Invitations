"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarCheck } from "lucide-react";

type FloatingRsvpButtonProps = {
  onClick: () => void;
  color: string;
  hidden?: boolean;
  label?: string;
};

// Shows once the guest scrolls past the cover; hides near the end where the RSVP section already is.
export default function FloatingRsvpButton({ onClick, color, hidden = false, label = "Confirmar asistencia" }: FloatingRsvpButtonProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const update = () => {
      const scrolled = window.scrollY;
      const distanceToBottom = document.documentElement.scrollHeight - (scrolled + window.innerHeight);
      setIsVisible(scrolled > window.innerHeight * 0.8 && distanceToBottom > window.innerHeight * 0.9);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <AnimatePresence>
      {isVisible && !hidden && (
        <motion.div
          className="pointer-events-none fixed inset-x-0 z-40 flex justify-center bottom-[max(1.25rem,env(safe-area-inset-bottom))]"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.25 }}
        >
          <button
            type="button"
            onClick={onClick}
            className="pointer-events-auto inline-flex min-h-12 items-center gap-2 rounded-full px-6 text-sm font-semibold text-white shadow-[0_8px_30px_rgba(0,0,0,0.25)] transition-transform active:scale-95"
            style={{ backgroundColor: color }}
          >
            <CalendarCheck className="h-5 w-5" />
            {label}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
