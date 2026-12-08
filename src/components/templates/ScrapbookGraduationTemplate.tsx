"use client";

import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";
import { TimelineItem, TemplateConfig, EditorData } from "@/lib/custom_types";
import Image from "next/image";
import { RsvpTrigger } from "./shared/RsvpTrigger";
import { AddToCalendar } from "./shared/AddToCalendar";
import { getCalendarEventFromData } from "@/lib/calendar";
import { formatEventDate, formatEventTime } from "@/lib/format";
import { getVenueMap, toMapLink } from "@/lib/links";
import { getFocalPoint } from "@/lib/focal";
import { MapEmbed } from "./shared/MapEmbed";

// Floating animation utility for stickers/elements
function FloatingSticker({
  children,
  delay = 0,
  yOffset = 15,
  duration = 4,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  yOffset?: number;
  duration?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={`absolute ${className}`}
      animate={{ y: [0, -yOffset, 0], rotate: [-2, 2, -2] }}
      transition={{
        repeat: Infinity,
        duration: duration,
        delay: delay,
        ease: "easeInOut",
      }}
    >
      {children}
    </motion.div>
  );
}

// Fade-in utility
function PopIn({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-10%" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.8, filter: "blur(4px)" }}
      animate={isInView ? { opacity: 1, scale: 1, filter: "blur(0px)" } : {}}
      transition={{ duration: 0.8, delay, type: "spring", bounce: 0.4 }}
    >
      {children}
    </motion.div>
  );
}

// Hardcoded pattern to avoid hydration mismatch while looking random
const ransomLetters = [
  { char: "G", bg: "bg-[var(--text-color)]", text: "text-[var(--background-color)]", font: "font-sans font-black", rotate: "-rotate-6", padding: "p-2" },
  { char: "r", bg: "bg-[#E5E5E5]", text: "text-[var(--text-color)]", font: "font-serif font-bold", rotate: "rotate-3", padding: "p-1" },
  { char: "a", bg: "bg-transparent", text: "text-[var(--text-color)]", font: "font-mono font-bold", rotate: "-rotate-2", padding: "p-1" },
  { char: "D", bg: "bg-[var(--text-color)]", text: "text-[var(--background-color)]", font: "font-serif font-black", rotate: "rotate-6", padding: "p-2" },
  { char: "u", bg: "bg-[#E5E5E5]", text: "text-[var(--text-color)]", font: "font-sans font-medium", rotate: "-rotate-3", padding: "p-1 md:p-2" },
  { char: "a", bg: "bg-transparent", text: "text-[var(--text-color)]", font: "font-serif font-black", rotate: "rotate-12", padding: "p-1" },
  { char: "c", bg: "bg-[#E5E5E5]", text: "text-[var(--text-color)]", font: "font-mono font-bold", rotate: "-rotate-6", padding: "p-2" },
  { char: "i", bg: "bg-[var(--text-color)]", text: "text-[var(--background-color)]", font: "font-sans font-light", rotate: "rotate-2", padding: "p-2" },
  { char: "o", bg: "bg-transparent", text: "text-[var(--text-color)]", font: "font-serif font-bold", rotate: "-rotate-12", padding: "p-1" },
  { char: "N", bg: "bg-[var(--text-color)]", text: "text-[var(--background-color)]", font: "font-sans font-black", rotate: "rotate-6", padding: "p-2" },
];

type GraduationTemplateProps = {
  template: TemplateConfig;
  data: EditorData;
  invitationId?: string;
  onRsvpClick?: () => void;
};

export default function ScrapbookGraduationTemplate({
  template,
  data,
  invitationId,
  onRsvpClick,
}: GraduationTemplateProps) {
  const { defaultData, features } = template;
  const invitationData = { ...defaultData, ...data };

  const colorPalette = {
    "--background-color": invitationData.backgroundColor || "#F4EFE6",
    "--text-color": invitationData.textColor || "#1A1A1A",
    "--primary-color": invitationData.primaryColor || "#FF1493",
  };

  const eventDateValue = invitationData.event_date as string | undefined;
  const formattedDate = formatEventDate(eventDateValue)
    ? [
        formatEventDate(eventDateValue, { day: '2-digit' }),
        formatEventDate(eventDateValue, { month: 'long' }).toUpperCase(),
        formatEventDate(eventDateValue, { year: 'numeric' }),
      ].join(' ')
    : '';
  const formattedTime = formatEventTime(eventDateValue);

  const venueName = (invitationData.venueName as string | undefined) || (invitationData.locationName as string | undefined) || '';
  const venue = getVenueMap({
    address: invitationData.mainVenueAddress as string | undefined,
    mapUrl: invitationData.mainVenueMapUrl as string | undefined,
    name: venueName,
    city: invitationData.venue_city as string | undefined,
  });
  const hasVenue = Boolean(venue.embedSrc || venue.openUrl || venueName || venue.address);

  return (
    <div
      className="w-full min-h-screen text-[var(--text-color)] overflow-hidden selection:bg-[var(--primary-color)] selection:text-white"
      style={{
        ...colorPalette,
        backgroundColor: "var(--background-color)",
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.06'/%3E%3C/svg%3E")`,
      }}
    >
      {/* Hero Collage Section */}
      <section className="relative min-h-[95vh] w-full flex flex-col items-center pt-8 md:pt-20 pb-10 px-4">
        {/* Background Decorative Stickers */}
        <FloatingSticker className="top-2 left-2 md:top-10 md:left-[10%] w-20 h-20 md:w-28 md:h-28 opacity-90 z-10" duration={5}>
          <Image
            src={invitationData.discoBallImage || "https://ykgyfxtzjedgastsuuaj.supabase.co/storage/v1/object/public/invitation-images/public/Graduation/discoball.png"}
            alt="Bola disco"
            fill
            sizes="112px"
            className="object-contain"
          />
        </FloatingSticker>

        <FloatingSticker className="top-2 right-2 md:top-4 md:right-[5%] w-15 h-15 md:w-30 md:h-30 opacity-90 z-10" delay={1} duration={3}>
          <Image
            src={invitationData.starBalloonImage || "https://ykgyfxtzjedgastsuuaj.supabase.co/storage/v1/object/public/invitation-images/public/Graduation/star.png"}
            alt="Globo de estrella"
            fill
            sizes="120px"
            className="object-contain"
          />
        </FloatingSticker>

        <div className="z-20 w-full max-w-lg flex flex-col items-center relative mt-20 md:mt-10">
          {/* Handwritten Intro */}
          <PopIn delay={0.2}>
            <p
              className="text-center text-lg md:text-2xl leading-relaxed mb-8 transform -rotate-2 px-2"
              style={{ fontFamily: "'Permanent Marker', 'Caveat', cursive" }}
            >
              {invitationData.heroTitle || "¡Por fin terminé! Me encantaría invitarte a ser parte de mi graduación y festejar conmigo"}
            </p>
          </PopIn>

          {/* Central Cutout Image */}
          <PopIn delay={0.4}>
            <div className="relative w-[280px] h-[320px] md:w-[350px] md:h-[400px] mb-6">
              <div className="absolute inset-0 bg-black/10 translate-x-2 translate-y-2 blur-sm" />
              <Image
                src={invitationData.hero_image_url || "https://ykgyfxtzjedgastsuuaj.supabase.co/storage/v1/object/public/invitation-images/public/Graduation/grad-profile.png"}
                alt={invitationData.heroNames || "Graduado"}
                fill
                sizes="(max-width: 768px) 280px, 350px"
                priority
                className="object-contain relative z-10 filter grayscale contrast-125"
                style={{ objectPosition: getFocalPoint(invitationData) }}
              />
            </div>
          </PopIn>
          
          <PopIn delay={0.5}>
            <h1 
              className="text-5xl md:text-6xl text-center mb-6 transform -rotate-3"
              style={{ fontFamily: "'Permanent Marker', 'Caveat', cursive", color: 'var(--primary-color)' }}
            >
              {invitationData.heroNames}
            </h1>
          </PopIn>

          {/* Ransom Note "GRADUATION" */}
          <PopIn delay={0.6}>
            <div className="flex justify-center items-center flex-wrap gap-1 mb-12">
              {ransomLetters.map((letter, i) => (
                <span key={i} className={`inline-block text-3xl md:text-3xl ${letter.bg} ${letter.text} ${letter.font} ${letter.rotate} ${letter.padding} shadow-sm border border-black/10`}>
                  {letter.char}
                </span>
              ))}
            </div>
          </PopIn>

          {/* Event Details - Typewriter Style */}
          <PopIn delay={0.8}>
            <div className="flex flex-col items-center space-y-4 font-mono font-bold text-center z-30 bg-[var(--background-color)]/80 backdrop-blur-sm p-4 rounded-xl">
              {formattedDate && (
                <p className="text-2xl md:text-3xl tracking-widest uppercase text-[var(--text-color)]">
                  {formattedDate}
                </p>
              )}
              {formattedTime && (
                <p className="text-3xl md:text-4xl text-[var(--primary-color)] tracking-widest">
                  {formattedTime}
                </p>
              )}
              <div className="pt-2">
                <AddToCalendar
                  event={getCalendarEventFromData(invitationData)}
                  primaryColor="var(--primary-color)"
                  textColor="#ffffff"
                  variant="solid"
                />
              </div>
            </div>
          </PopIn>
        </div>
      </section>

      {/* Rough Edge Divider */}
      <div className="w-full h-4 bg-transparent border-t-2 border-dashed border-black/20 my-8" />

      {/* Timeline Section - Scrapbook Layout */}
      <section className="py-16 px-6 relative">
        <div className="max-w-2xl mx-auto">
          <PopIn>
            <h2
              className="text-4xl text-center mb-16 transform rotate-1"
              style={{ fontFamily: "'Permanent Marker', 'Caveat', cursive" }}
            >
              El Plan
            </h2>
          </PopIn>

          <div className="space-y-8">
            {invitationData.timelineItems?.map((item: TimelineItem, index: number) => {
              const itemMapLink = toMapLink(item.mapLink);
              return (
              <PopIn delay={index * 0.15} key={index}>
                <div className={`relative flex items-center p-4 bg-white border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] ${index % 2 === 0 ? "rotate-1" : "-rotate-1"} hover:rotate-0 transition-transform`}>
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-6 bg-white/40 backdrop-blur-md border border-white/60 shadow-sm rotate-2" />

                  <div className="flex-1 font-mono">
                    <span className="inline-block bg-[var(--primary-color)] text-white px-2 py-1 text-xs font-bold mb-2">
                      {item.time}
                    </span>
                    <h3 className="text-xl font-bold uppercase tracking-tight mb-1">
                      {item.title}
                    </h3>
                    <p className="text-black/70 text-sm">{item.location}</p>
                    {itemMapLink && (
                      <a
                        href={itemMapLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center min-h-11 py-3 text-sm font-bold text-[var(--primary-color)] uppercase tracking-widest hover:underline"
                      >
                        Ver en Mapa
                      </a>
                    )}
                  </div>
                </div>
              </PopIn>
              );
            })}
          </div>
          
          <FloatingSticker className="top-10 left-[-5%] md:left-[70%] w-32 h-32 opacity-90 z-10" duration={5}>
            <Image src={invitationData.discoBallImage || "https://ykgyfxtzjedgastsuuaj.supabase.co/storage/v1/object/public/invitation-images/public/Graduation/discoball.png"} alt="" fill sizes="128px" className="object-contain" />
          </FloatingSticker>
        </div>
      </section>

      {/* Visual Address / Location Section */}
      {hasVenue && (
      <section className="py-16 px-6 relative flex justify-center">
        <div className="max-w-2xl w-full">
          <PopIn>
            <div className="relative bg-[#FAFAFA] border-2 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-6 md:p-10 transform -rotate-1">
              {/* Masking Tape effect */}
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-32 h-8 bg-[#EAE6D7]/80 backdrop-blur-md border border-black/10 shadow-sm rotate-2 mix-blend-multiply" />
              
              <h2
                className="text-3xl md:text-4xl text-center mb-8"
                style={{ fontFamily: "'Permanent Marker', 'Caveat', cursive" }}
              >
                ¿Dónde es la fiesta?
              </h2>

              <div className="flex flex-col md:flex-row gap-6 items-center">
                {/* Visual Map Embedded Iframe */}
                {venue.embedSrc && (
                <div className="w-full md:w-1/2 h-48 bg-[#E5E5E5] border-2 border-black relative overflow-hidden flex items-center justify-center group">
                  <div 
                    className="absolute inset-0 opacity-40 z-0" 
                    style={{ backgroundImage: 'radial-gradient(var(--text-color) 1px, transparent 1px)', backgroundSize: '12px 12px' }}
                  />
                  <div className="absolute inset-0 z-10">
                    <MapEmbed src={venue.embedSrc} accentColor={colorPalette['--primary-color']} className="grayscale contrast-125" />
                  </div>
                </div>
                )}

                {/* Address Details & CTA */}
                <div className={`w-full ${venue.embedSrc ? "md:w-1/2" : ""} flex flex-col space-y-6 font-mono text-center md:text-left`}>
                  <div>
                    <h3 className="text-xl font-black uppercase tracking-tight mb-2">Ubicación</h3>
                    {venueName && (
                      <p className="text-lg font-bold text-[var(--primary-color)]">
                        {venueName}
                      </p>
                    )}
                    {venue.address && (
                      <p className="text-black/80 mt-2 text-sm leading-relaxed">
                        {venue.address}
                      </p>
                    )}
                  </div>

                  {venue.openUrl && (
                  <a
                    href={venue.openUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center min-h-11 text-center w-full py-3 bg-[var(--text-color)] text-[var(--background-color)] font-bold uppercase tracking-widest hover:bg-[var(--primary-color)] transition-colors border-2 border-transparent hover:border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[2px] hover:translate-x-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-[2px] active:translate-x-[2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                  >
                    Abrir en Maps
                  </a>
                  )}
                </div>
              </div>
            </div>
          </PopIn>
        </div>
      </section>
      )}

      {onRsvpClick && (
        <section className="py-20 px-6 text-center">
          <RsvpTrigger onClick={onRsvpClick} primaryColor={colorPalette['--primary-color']} />
        </section>
      )}

      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Permanent+Marker&family=Caveat:wght@400;700&display=swap");
      `}</style>
    </div>
  );
}

