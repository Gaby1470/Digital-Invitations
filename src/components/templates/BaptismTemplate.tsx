"use client";

import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Godparent, TimelineItem, TemplateConfig, EditorData } from '@/lib/custom_types';
import { RsvpTrigger } from "./shared/RsvpTrigger";
import { AddToCalendar } from './shared/AddToCalendar';
import { MapEmbed } from './shared/MapEmbed';
import { getCalendarEventFromData } from '@/lib/calendar';
import { formatEventDate } from '@/lib/format';
import { toExternalUrl, toMapLink, getVenueMap } from '@/lib/links';

/**
 * Ethereal fade-in for sacred milestones, optimized for mobile performance.
 */
function SacredFadeIn({ children, delay = 0 }: { children: React.ReactNode, delay?: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-30px 0px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 15 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 1.0, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

type BaptismTemplateProps = {
  template: TemplateConfig;
  data: EditorData;
  onRsvpClick?: () => void;
};

export default function BaptismTemplate({ template, data, onRsvpClick }: BaptismTemplateProps) {
  const { defaultData } = template;
  const invitationData = { ...defaultData, ...data };

  const venueMap = getVenueMap({
    address: invitationData.mainVenueAddress,
    mapUrl: invitationData.mainVenueMapUrl,
    name: invitationData.locationName,
    city: invitationData.venue_city,
  });
  const giftRegistryUrl = toExternalUrl(invitationData.giftRegistryUrl);

  const date = formatEventDate(invitationData.event_date, { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div 
      className="w-full font-serif overflow-x-hidden relative select-none"
      style={{
        backgroundColor: invitationData.backgroundColor,
        color: invitationData.textColor
      }}
    >
      {/* Background Ambient Watercolor Glows */}
      <div className="absolute top-0 left-0 right-0 h-[600px] overflow-hidden pointer-events-none z-0 opacity-40">
        <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full blur-[80px]" style={{ backgroundColor: invitationData.primaryColor }} />
        <div className="absolute top-40 -right-20 w-72 h-72 rounded-full blur-[80px]" style={{ backgroundColor: invitationData.primaryColor }} />
      </div>

      {/* Hero: Elegant Calligraphy & Header */}
      <section className="relative min-h-[92vh] w-full flex flex-col justify-between items-center text-center px-6 pt-16 pb-12 z-10">
        <div className="flex-1 flex flex-col justify-center items-center w-full max-w-lg mx-auto">

          {/* Subtle Cross Motif */}
          <SacredFadeIn delay={0.2}>
            <div className="flex justify-center items-center mb-6">
              <svg width="24" height="36" viewBox="0 0 24 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2V34M6 11H18" stroke={invitationData.primaryColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          </SacredFadeIn>

          {/* Header Title */}
          <SacredFadeIn delay={0.4}>
            <h2 
              className="text-4xl sm:text-5xl md:text-6xl tracking-wide mb-4 font-normal"
              style={{ color: invitationData.primaryColor, fontFamily: "'Sofia', 'Great Vibes', cursive, serif" }}
            >
              {invitationData.heroTitle}
            </h2>
          </SacredFadeIn>

          {/* Main Watercolor Floral Frame Wrapper for Mobile */}
          <div className="relative my-4 py-6 px-4 w-full flex flex-col items-center">
            {/* The Child's Name */}
            <SacredFadeIn delay={0.7}>
              <h1 className="font-script text-5xl sm:text-6xl md:text-7xl font-light tracking-tight leading-tight mb-2" style={{color: invitationData.textColor}}>
                {invitationData.heroNames}
              </h1>
            </SacredFadeIn>
          </div>

          {/* Date Stamp derived from the actual card */}
          <SacredFadeIn delay={1.0}>
            <div className="mt-6 flex flex-col items-center">
              <div className="h-px w-16 mb-4" style={{ backgroundColor: invitationData.primaryColor, opacity: 0.5 }} />
              {date && (
                <p className="text-xl sm:text-2xl tracking-wide font-light" style={{ color: invitationData.textColor }}>
                  {date}
                </p>
              )}
              <div className="h-px w-16 mt-4 mb-6" style={{ backgroundColor: invitationData.primaryColor, opacity: 0.5 }} />
              <AddToCalendar
                event={getCalendarEventFromData(invitationData)}
                primaryColor={invitationData.primaryColor}
                textColor={invitationData.textColor}
                variant="outline"
                className="min-h-11 font-sans text-sm whitespace-nowrap"
              />
            </div>
          </SacredFadeIn>

        </div>

        {/* Floating Peace Dove Indicator */}
        <div className="w-full text-center opacity-40 animate-bounce mt-4 text-xl">
          🕊️
        </div>
      </section>

      {/* Timeline/Ceremony Section */}
      <section className="py-16 px-6 relative z-10 max-w-md mx-auto">
        <SacredFadeIn>
          <div className="text-center mb-12">
            <span className="text-xs uppercase tracking-[0.3em] font-sans font-medium block mb-2" style={{ color: invitationData.primaryColor }}>
              Agenda del Día
            </span>
            <h3 className="font-script text-2xl font-light italic">{invitationData.timelineTitle}</h3>
          </div>
        </SacredFadeIn>

        <div className="relative border-l-2 ml-4 pl-6 space-y-12" style={{ borderColor: `${invitationData.primaryColor}30` }}>
          {invitationData.timelineItems?.map((item: TimelineItem, index: number) => {
            const itemMapLink = toMapLink(item.mapLink);
            return (
            <div key={index} className="relative">
              {/* Custom Watercolor Leaf Bullet Node */}
              <div 
                className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full border-2 bg-white flex items-center justify-center"
                style={{ borderColor: invitationData.primaryColor }}
              >
                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: invitationData.primaryColor }} />
              </div>

              <SacredFadeIn delay={index * 0.1}>
                <span className="font-sans text-xs font-bold tracking-wider uppercase block mb-1" style={{ color: invitationData.textColor }}>
                  {item.time}
                </span>
                <h4 className="font-script text-3xl font-medium tracking-tight mb-1" style={{ color: invitationData.textColor }}>
                  {item.title}
                </h4>
                <p className="text-1xl font-light opacity-90 leading-relaxed">
                  {item.location}
                </p>
                {itemMapLink && (
                  <a
                    href={itemMapLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 px-5 py-3 min-h-11 rounded-full font-sans text-xs tracking-widest uppercase border active:bg-stone-50 active:scale-95 transition-all shadow-sm inline-flex items-center justify-center"
                    style={{ borderColor: invitationData.primaryColor, color: invitationData.primaryColor }}
                  >
                    Ver en Mapa
                  </a>
                )}
              </SacredFadeIn>
            </div>
            );
          })}
        </div>
      </section>

      {/* Parents Section */}
      {(invitationData.partner1Parents?.length > 0 || invitationData.partner2Parents?.length > 0) && (
        <section className="px-6 text-center relative z-10">
          <div className="max-w-md mx-auto py-16">
            <SacredFadeIn>
              <span className="text-xs uppercase tracking-[0.3em] font-sans font-medium block mb-2" style={{ color: invitationData.primaryColor }}>
                {invitationData.parentsTitle || "Con la bendición de"}
              </span>
              <h3 className="text-3xl font-light mb-10" style={{ fontFamily: "'Sofia', 'Great Vibes', cursive, serif", color: invitationData.textColor }}>
                {invitationData.parentsSectionTitle || 'Mis Padres'}
              </h3>
              <div className="font-script text-2xl flex flex-col gap-2">
                {invitationData.partner1Parents?.map((name: string, index: number) => (
                  <p key={`p1-${index}`} className="text-1xl font-normal" style={{ color: invitationData.textColor }}>{name}</p>
                ))}
                {invitationData.partner2Parents?.map((name: string, index: number) => (
                  <p key={`p2-${index}`} className="text-1xl font-normal" style={{ color: invitationData.textColor }}>{name}</p>
                ))}
              </div>
            </SacredFadeIn>
          </div>
        </section>
      )}

      {/* Godparents/Padrinos Section */}
      <section className="py-16 px-6 text-center bg-white rounded-t-[40px] shadow-[0_-10px_30px_rgba(162,123,92,0.04)] relative z-10">
        <div className="max-w-md mx-auto">
          <SacredFadeIn>
            <span className="text-xs uppercase tracking-[0.3em] font-sans font-medium block mb-2" style={{ color: invitationData.primaryColor }}>
              {invitationData.godparentsSubtitle || 'Guías de Fe'}
            </span>
            <h3 className="text-3xl font-light mb-10" style={{ fontFamily: "'Sofia', 'Great Vibes', cursive, serif", color: invitationData.textColor }}>
              {invitationData.godparentsTitle || 'Mis Padrinos'}
            </h3>

            <div className="flex flex-col gap-8">
              {invitationData.godparents?.map((godparent: Godparent, index: number) => (
                <div key={index} className="font-script text-2xl p-4 rounded-2xl bg-[#FCFBF7] border border-dashed" style={{ borderColor: `${invitationData.primaryColor}40` }}>
                  <p className="text-xs uppercase tracking-widest font-sans font-semibold mb-1" style={{ color: invitationData.textColor }}>{godparent.role}</p>
                  <p className="text-1xl font-normal" style={{ color: invitationData.textColor }}>{godparent.name}</p>
                </div>
              ))}
            </div>
          </SacredFadeIn>
        </div>
      </section>

      {/* Map Section */}
      {(venueMap.embedSrc || venueMap.address || invitationData.locationName) && (
        <section className="py-16 px-6 bg-white relative z-10">
          <div className="max-w-md mx-auto p-8 rounded-3xl border relative bg-white shadow-lg" style={{ borderColor: `${invitationData.primaryColor}40` }}>
            <div className="absolute top-3 left-3 w-3 h-3 border-t border-l" style={{ borderColor: invitationData.primaryColor }} />
            <div className="absolute bottom-3 right-3 w-3 h-3 border-b border-r" style={{ borderColor: invitationData.primaryColor }} />

            <div className="text-center">
              <SacredFadeIn>
                <span className="text-xs uppercase tracking-[0.3em] font-sans font-medium block mb-2" style={{ color: invitationData.primaryColor }}>
                  Ubicación
                </span>
                <h3 className="text-3xl font-light italic" style={{ fontFamily: "'Sofia', 'Great Vibes', cursive, serif" }}>
                  {invitationData.locationName}
                </h3>
                {venueMap.address && (
                  <p className="text-sm mt-2 opacity-80">
                    {venueMap.address}
                  </p>
                )}
                {venueMap.openUrl && (
                  <a
                    href={venueMap.openUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 px-6 py-3 min-h-11 rounded-full font-sans text-xs tracking-widest uppercase border active:bg-stone-50 active:scale-95 transition-all shadow-sm inline-flex items-center justify-center"
                    style={{ borderColor: invitationData.primaryColor, color: invitationData.primaryColor }}
                  >
                    Abrir en Maps
                  </a>
                )}
              </SacredFadeIn>
              {venueMap.embedSrc && (
                <SacredFadeIn delay={0.2}>
                  <div className="mt-8 aspect-video w-full rounded-2xl overflow-hidden [&>iframe]:grayscale-[80%]">
                    <MapEmbed src={venueMap.embedSrc} accentColor={invitationData.primaryColor} />
                  </div>
                </SacredFadeIn>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Reception / Closing Card */}
      <section className="py-20 px-6 text-center relative z-10" style={{ backgroundColor: invitationData.backgroundColor }}>
        <SacredFadeIn>
          <div className="max-w-sm mx-auto p-8 rounded-3xl border relative bg-white shadow-sm" style={{ borderColor: `${invitationData.primaryColor}40` }}>
            {/* Elegant corner accents */}
            <div className="absolute top-3 left-3 w-3 h-3 border-t border-l" style={{ borderColor: invitationData.primaryColor }} />
            <div className="absolute bottom-3 right-3 w-3 h-3 border-b border-r" style={{ borderColor: invitationData.primaryColor }} />

            <h3 className="text-lg uppercase tracking-widest font-sans font-medium mb-4" style={{ color: invitationData.textColor }}>
              {invitationData.receptionTitle}
            </h3>
            <p className="text-lg font-light italic leading-relaxed mb-6 opacity-95">
              {invitationData.receptionText}
            </p>
          </div>
        </SacredFadeIn>
      </section>
      
      {/* Gift Registry Section */}
      {giftRegistryUrl && (
        <section className="py-16 px-6 text-center relative z-10" style={{ backgroundColor: invitationData.backgroundColor }}>
          <SacredFadeIn>
            <div className="max-w-sm mx-auto p-8 rounded-3xl border relative bg-white shadow-sm" style={{ borderColor: `${invitationData.primaryColor}40` }}>
              {/* Elegant corner accents */}
              <div className="absolute top-3 left-3 w-3 h-3 border-t border-l" style={{ borderColor: invitationData.primaryColor }} />
              <div className="absolute bottom-3 right-3 w-3 h-3 border-b border-r" style={{ borderColor: invitationData.primaryColor }} />

              <h3 className="text-lg uppercase tracking-widest font-sans font-medium mb-4" style={{ color: invitationData.textColor }}>
                {invitationData.giftTitle || 'Mesa de Regalos'}
              </h3>
              <p className="text-lg font-light italic leading-relaxed mb-6 opacity-95">
                {invitationData.giftMessage || 'Tu presencia es nuestro mayor regalo, pero si deseas tener un detalle, puedes ver nuestras sugerencias aquí:'}
              </p>
              <a
                href={giftRegistryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 px-6 py-3 min-h-11 rounded-full font-sans text-xs tracking-widest uppercase border active:bg-stone-50 active:scale-95 transition-all shadow-sm inline-flex items-center justify-center"
                style={{ borderColor: invitationData.primaryColor, color: invitationData.primaryColor }}
              >
                {invitationData.giftButtonText || 'Ver Mesa de Regalos'}
              </a>
            </div>
          </SacredFadeIn>
        </section>
      )}

      {onRsvpClick && (
        <section className="py-20 px-6 text-center">
          <RsvpTrigger onClick={onRsvpClick} primaryColor={invitationData.primaryColor} />
        </section>
      )}
    </div>
  );
}