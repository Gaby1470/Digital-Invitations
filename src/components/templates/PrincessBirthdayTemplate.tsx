"use client";

import { motion, useInView } from 'framer-motion';
import { useState, useRef } from 'react';
import { TemplateConfig } from '@/lib/custom_types';
import { EditorData } from "@/lib/custom_types";
import Image from 'next/image';
import { RsvpTrigger } from "./shared/RsvpTrigger";
import { AddToCalendar } from './shared/AddToCalendar';
import { getCalendarEventFromData } from '@/lib/calendar';
import { formatEventDate, formatEventTime } from '@/lib/format';
import { getVenueMap } from '@/lib/links';
import { getFocalPoint } from '@/lib/focal';

// Soft, elegant fade-in animation suitable for a princess theme
function GentleFadeIn({ children, delay = 0, direction = "up" }: { children: React.ReactNode, delay?: number, direction?: "up" | "none" }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-20px" });

  const yOffset = direction === "up" ? 25 : 0;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: yOffset }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.9, ease: "easeOut", delay }}
      className="w-full flex justify-center"
    >
      {children}
    </motion.div>
  );
}

// Floating sparkle effect for the background
function FloatingSparkles() {
  const [sparkles] = useState(() => {
    return [...Array(8)].map(() => ({
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      duration: 3 + Math.random() * 3,
      delay: Math.random() * 2,
    }));
  });

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {sparkles.map((style, i) => (
        <motion.div
          key={i}
          className="absolute text-yellow-500/50 text-xl sm:text-2xl drop-shadow-sm"
          style={{
            top: style.top,
            left: style.left,
          }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.1, 0.9, 0.1],
            scale: [0.7, 1.2, 0.7],
          }}
          transition={{
            duration: style.duration,
            repeat: Infinity,
            ease: "easeInOut",
            delay: style.delay,
          }}
        >
          ✨
        </motion.div>
      ))}
    </div>
  );
}

type PrincessBirthdayTemplateProps = {
  template: TemplateConfig;
  data: EditorData;
  onRsvpClick?: () => void;
};

export default function PrincessBirthdayTemplate({ template, data, onRsvpClick }: PrincessBirthdayTemplateProps) {
  const { defaultData, font } = template;
  const invitationData = { ...defaultData, ...data };
  
  // Design system: Blush pinks, champagne gold, elegant serif
  const theme = {
    bg: invitationData.backgroundColor || '#FDF6F8', 
    textPrimary: invitationData.textPrimary || '#C28B96', 
    textGold: invitationData.textGold || '#B89766', 
    textDark: invitationData.textDark || '#5A4A42', 
    cardBg: 'rgba(255, 255, 255, 0.65)', 
  };

  const eventWeekday = formatEventDate(invitationData.event_date, { weekday: 'long' });
  const eventDayMonth = formatEventDate(invitationData.event_date, { month: 'long', day: 'numeric' });
  const eventTimeRange =
    invitationData.startTime && invitationData.endTime
      ? `${invitationData.startTime} - ${invitationData.endTime}`
      : invitationData.time || formatEventTime(invitationData.event_date);
  const venueMap = getVenueMap({ address: invitationData.location });

  return (
    <div className={`w-full min-h-screen overflow-x-hidden relative pb-48 ${font}`} style={{ backgroundColor: theme.bg }}>

      {/* Background Image Layer */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: 'url(/pinkBackground.webp)' }}
      />
      {/* Subtle overlay to ensure the text and cards remain readable over the image */}
      <div className="absolute inset-0 z-0 bg-white/30 pointer-events-none" />

      <FloatingSparkles />

      {/* Decorative Castle - Fixed to bottom */}
      <div className="absolute bottom-0 left-0 w-full flex justify-center pointer-events-none z-0">
        <div className="absolute inset-0 bg-gradient-to-t from-transparent to-white/40 opacity-30" />
        <div className="w-full max-w-[450px] h-[450px] relative">
          <Image 
            src="/castillo.png" 
            alt="Castillo" 
            fill
            sizes="450px"
            className="object-contain opacity-80 drop-shadow-2xl" 
          />
        </div>
      </div>

      {/* Pink Bow Image Fixed at the Very Top */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20 w-full flex justify-center mt-4">
        <GentleFadeIn direction="none">
          <div className="w-full max-w-xs h-24 relative">
            <Image 
              src="/pink-bow.png" 
              alt="Moño decorativo" 
              fill
              priority
              sizes="320px"
              className="object-contain drop-shadow-md" 
            />
          </div>
        </GentleFadeIn>
      </div>

      {/* CONTENT LAYER */}
      <div className="relative z-10 max-w-md mx-auto flex flex-col items-center px-6 pt-48 text-center font-serif">

        {/* Header Strings */}
        <GentleFadeIn delay={0.2}>
          <div className="mb-8 flex flex-col items-center w-full">
            <p className="text-[1.75rem] font-script italic tracking-wider mb-1" style={{ color: theme.textPrimary }}>
              {invitationData.age ? `Acompáñanos a celebrar los ${invitationData.age} años de la` : "Había una vez..."}
            </p>
            <h2 className="text-4xl sm:text-5xl font-light tracking-[0.2em] uppercase" style={{ color: theme.textGold }}>
              Princesa
            </h2>
            <p className="mt-5 text-xs tracking-[0.25em] uppercase font-semibold" style={{ color: theme.textDark }}>
              ¡Será una fiesta real llena de magia y diversión!
            </p>
            <h1 className="text-5xl sm:text-6xl mt-2 font-script italic drop-shadow-sm" style={{ color: theme.textPrimary }}>
              {invitationData.heroNames ? `Cumpleaños de ${invitationData.heroNames}` : "Cumpleaños de Olivia"}
            </h1>
          </div>
        </GentleFadeIn>

        {/* Hero Section: Royal Portrait (Kid Photo) */}
        <GentleFadeIn delay={0.4}>
          <div className="w-full mb-12 relative flex flex-col items-center">

            {/* The Floating Name Badge */}
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-20 bg-white/95 backdrop-blur-md px-6 py-1.5 rounded-full border border-[#E6D089] shadow-md">
              <span className="text-lg font-script tracking-wide" style={{ color: theme.textDark }}>
                {invitationData.heroNames || "Olivia"}
              </span>
            </div>

            {/* Elegant oval frame with gold border */}
            <div className="w-52 h-72 relative z-10 p-1 rounded-t-full rounded-b-full bg-gradient-to-b from-[#E6D089] to-[#AA7F39] shadow-[0_15px_35px_rgba(184,151,102,0.25)]">
              <div className="w-full h-full bg-white rounded-t-full rounded-b-full overflow-hidden border-4 border-white relative">
                {invitationData.photoUrl ? (
                  <Image 
                    src={invitationData.photoUrl} 
                    alt={invitationData.heroNames || "Retrato de la cumpleañera"}
                    fill
                    sizes="208px"
                    priority
                    className="object-cover"
                    style={{ objectPosition: getFocalPoint(invitationData) }}
                  />
                ) : (
                  <div className="w-full h-full bg-[#FCF1F1]" />
                )}
              </div>
            </div>
          </div>
        </GentleFadeIn>

        {/* Event Details: Glassmorphism Card */}
        <section className="w-full mb-6">
          <GentleFadeIn delay={0.6}>
            <div className="backdrop-blur-md rounded-[2.5rem] p-8 border border-white/80 shadow-[0_8px_32px_rgba(194,139,150,0.15)] relative w-full" style={{ backgroundColor: theme.cardBg }}>

              <div className="flex flex-col gap-5 text-center">

                {/* Date & Time block */}
                {(eventDayMonth || eventTimeRange) && (
                <div>
                  {eventWeekday && (
                    <p className="text-sm uppercase tracking-[0.2em] mb-1.5 font-medium" style={{ color: theme.textGold }}>
                      {eventWeekday}
                    </p>
                  )}
                  {eventDayMonth && (
                    <p className="text-3xl font-script font-light tracking-widest mb-2" style={{ color: theme.textDark }}>
                      {eventDayMonth}
                    </p>
                  )}
                  {eventTimeRange && (
                    <p className="text-sm font-medium tracking-[0.15em]" style={{ color: theme.textGold }}>
                      {eventTimeRange}
                    </p>
                  )}
                  {eventDayMonth && (
                    <div className="mt-4 flex justify-center">
                      <AddToCalendar
                        event={getCalendarEventFromData(invitationData)}
                        primaryColor={theme.textGold}
                        textColor="#ffffff"
                        variant="pill"
                      />
                    </div>
                  )}
                </div>
                )}

                {(eventDayMonth || eventTimeRange) && (venueMap.address || venueMap.openUrl) && (
                  <div className="w-12 h-[1px] bg-gradient-to-r from-transparent via-[#C28B96] to-transparent mx-auto opacity-40" />
                )}

                {/* Location with Action Button */}
                {(venueMap.address || venueMap.openUrl) && (
                <div className="flex flex-col items-center">
                  <p className="text-xs uppercase tracking-[0.25em] mb-2 font-semibold" style={{ color: theme.textGold }}>
                    Ubicación de la Fiesta
                  </p>
                  {venueMap.address && (
                    <p className="text-xl font-light leading-relaxed px-2 tracking-wide mb-4" style={{ color: theme.textDark }}>
                      {venueMap.address}
                    </p>
                  )}
                  {venueMap.openUrl && (
                    <a 
                      href={venueMap.openUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 min-h-11 py-3 px-6 rounded-full border border-white/60 bg-white/40 text-xs uppercase tracking-widest font-medium shadow-sm transition-all hover:bg-white/60 active:scale-95"
                      style={{ color: theme.textDark }}
                    >
                      <span>📍</span> Cómo Llegar
                    </a>
                  )}
                </div>
                )}

              </div>
            </div>
          </GentleFadeIn>
        </section>

        {/* Note for Parents / Aviso Real */}
        <section className="w-full mb-8">
          <GentleFadeIn delay={0.65}>
            <div className="backdrop-blur-md rounded-[2.5rem] p-6 border border-white/80 shadow-[0_8px_32px_rgba(194,139,150,0.15)] relative w-full flex flex-col items-center text-center" style={{ backgroundColor: theme.cardBg }}>
              <p className="text-[18px] uppercase tracking-[0.25em] mb-2 font-bold" style={{ color: theme.textGold }}>
                Nota para los Papás
              </p>
              <p className="text-[18px] font-light italic leading-relaxed tracking-wide px-2" style={{ color: theme.textDark }}>
                {invitationData.parentalNotes || invitationData.extraInfo || "Por favor traigan un cambio de ropa para las niñas ya que habrá juegos de agua. ¡Y sean puntuales para no perderse el show de magia!"}
              </p>
            </div>
          </GentleFadeIn>
        </section>

        {onRsvpClick && (
          <section className="py-20 px-6 text-center">
            <RsvpTrigger onClick={onRsvpClick} primaryColor={theme.textGold} />
          </section>
        )}
      </div>
    </div>
  );
}