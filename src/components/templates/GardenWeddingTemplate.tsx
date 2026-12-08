"use client";

import React, { useState } from 'react';
import Image from 'next/image';
import { motion, useInView } from "framer-motion";
import { TemplateConfig, TimelineItem } from "@/lib/custom_types";
import { EditorData } from "@/lib/custom_types";
import Lightbox from "./shared/Lightbox";
import { TextWithBreaks } from './shared/TextWithBreaks';
import { RsvpTrigger } from './shared/RsvpTrigger';
import { AddToCalendar } from './shared/AddToCalendar';
import { getCalendarEventFromData } from '@/lib/calendar';
import { Calendar } from 'lucide-react';
import { formatEventDate } from '@/lib/format';
import { toExternalUrl, toMapLink, getVenueMap } from '@/lib/links';
import { getFocalPoint } from '@/lib/focal';

// A utility for animations, similar to other templates
function AnimatedSection({ children, delay = 0 }: { children: React.ReactNode; delay?: number; }) {
  const ref = React.useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-40px 0px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.8, delay, ease: [0.21, 0.45, 0.32, 0.9] }}
    >
      {children}
    </motion.div>
  );
}

type GardenWeddingTemplateProps = {
  template: TemplateConfig;
  data: EditorData;
  invitationId?: string;
  onRsvpClick?: () => void;
};

const TIMELINE_ICONS: { keywords: string[]; src: string }[] = [
  { keywords: ['ceremonia', 'ceremony', 'church', 'iglesia', 'misa', 'civil'], src: '/ceremonia-acuarela.png' },
  { keywords: ['recepción', 'recepcion', 'reception', 'cocktail', 'cóctel', 'coctel'], src: '/recepcion-acuarela.png' },
  { keywords: ['cena', 'dinner', 'baile', 'dance', 'banquete', 'banquet'], src: '/cena-acuarela.png' },
  { keywords: ['pastel', 'cake', 'tarta', 'torte'], src: '/cake-icon.png' },
  { keywords: ['tornaboda', 'afterparty', 'after', 'fiesta', 'party'], src: '/torna-acuarela.png' },
];

function getTimelineIcon(title: string, index: number): string {
  const lower = title.toLowerCase();
  const match = TIMELINE_ICONS.find(({ keywords }) => keywords.some((kw) => lower.includes(kw)));
  if (match) return match.src;
  // fallback: cycle through icons by index
  return TIMELINE_ICONS[index % TIMELINE_ICONS.length].src;
}

export default function GardenWeddingTemplate({ template, data, invitationId, onRsvpClick }: GardenWeddingTemplateProps) {
  const { defaultData, features } = template;
  const invitationData = { ...defaultData, ...data };

  const coupleNames = invitationData.heroNames || `${invitationData.partner1Name || "Alicia"} & ${invitationData.partner2Name || "Oliver"}`;

  const weddingDay = formatEventDate(invitationData.event_date, { day: '2-digit' });
  const weddingMonth = formatEventDate(invitationData.event_date, { month: 'long' });
  const weddingYear = formatEventDate(invitationData.event_date, { year: 'numeric' });

  const primaryText = invitationData.textColor || '#292524';
  const accentColor = invitationData.primaryColor || '#646f58';
  const cardBgColor = invitationData.secondaryColor || '#8c8470';
  const bgColor = invitationData.backgroundColor || '#Fdfbf5';
  const buttonTextColor = invitationData.buttonTextColor || '#fcfaf2';

  // Venue image controls
  const venueImageHeight = 144; // px
  const venueImageOffsetX = 0; // px
  const venueImageOffsetY = 0; // px

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const handleImageClick = (imageUrl: string) => {
    setSelectedImage(imageUrl);
    setLightboxOpen(true);
  };

  const galleryImages = invitationData.galleryImages && invitationData.galleryImages.length > 0
    ? invitationData.galleryImages
    : ['/acuarela1.webp', '/acuarela2.webp', '/save-date-acuarela.jpg', '/garden-background.webp'];

  const giftRegistryLink = toExternalUrl(invitationData.giftRegistryUrl);
  const giftMessage = invitationData.giftMessage?.trim() || '';
  const { openUrl: mapsLink } = getVenueMap({
    address: invitationData.mainVenueAddress,
    mapUrl: invitationData.mainVenueMapUrl,
    name: invitationData.locationName,
    city: invitationData.venue_city,
  });
  const dressCodeWomenLink = toExternalUrl(invitationData.dressCode?.pinterestUrlWoman);
  const dressCodeMenLink = toExternalUrl(invitationData.dressCode?.pinterestUrlMan);
  const womenAttire = typeof invitationData.dressCode?.woman === 'string' ? invitationData.dressCode.woman : '';
  const menAttire = typeof invitationData.dressCode?.man === 'string' ? invitationData.dressCode.man : '';

  return (
    <div className="max-w-md mx-auto bg-[#Fdfbf5] min-h-screen shadow-2xl overflow-hidden font-sans" style={{ color: primaryText, backgroundColor: bgColor }}>

      {/* 1. HERO / COVER SECTION */}
      <section className="relative w-full min-h-[800px] flex flex-col items-center justify-center p-6">
        {/* Full-section background image */}
        <div className="absolute inset-0 z-0">
          <Image src={invitationData.heroImageUrl || "/garden-background.webp"} alt="Fondo de jardín" fill priority sizes="(max-width: 448px) 100vw, 448px" className="object-cover" style={{ objectPosition: getFocalPoint(invitationData) }} />
        </div>

        <div className="absolute -top-4 right-0 w-40 h-40 pointer-events-none">
          <Image src={invitationData.heroDecorationUrl || "/flores-blancas.webp"} alt="Flores blancas" fill sizes="160px" className="object-contain" />
        </div>

        {/* Main Invitation Card */}
        <div className="relative z-10 w-full min-h-[550px] p-8 pb-24 text-center shadow-lg flex flex-col justify-center items-center rounded-sm" style={{backgroundColor: cardBgColor, color: invitationData.buttonTextColor || '#f0eee4'}}>


          <p className="text-xs tracking-widest uppercase mb-8 z-10"><TextWithBreaks text={invitationData.heroTitle || "Acompáñanos a celebrar<br />la boda de"} /></p>

          <h1 className="text-[clamp(2.5rem,12vw,3.75rem)] font-script italic mb-4 z-10 leading-tight break-words max-w-full">
            {coupleNames}
          </h1>

          <div className="mt-12 text-sm tracking-widest uppercase z-10 space-y-1">
            <p>{invitationData.locationName || "Villa Cantacuzino"}</p>
            <p>{invitationData.venue_city || "Tuscany, Italy"}</p>
          </div>

          {/* Outstanding Date Display (Animated) */}
          {weddingDay && (
          <motion.div 
            className="mt-10 z-10 flex flex-col items-center"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { 
                  staggerChildren: 0.4, 
                  delayChildren: 0.6 
                }
              }
            }}
          >
            {/* Month fades in and slides down slightly */}
            <motion.span 
              variants={{ 
                hidden: { opacity: 0, y: -10 }, 
                visible: { opacity: 0.9, y: 0 } 
              }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="text-xs uppercase tracking-[0.4em] mb-3"
            >
              {weddingMonth}
            </motion.span>

            {/* Day and lines fade and scale in */}
            <motion.div 
              variants={{ 
                hidden: { opacity: 0, scale: 0.95 }, 
                visible: { opacity: 1, scale: 1 } 
              }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="flex items-center justify-center gap-6"
            >
              <div className="w-12 h-[1px] bg-current opacity-40"></div>
              <span className="text-6xl font-script italic leading-none drop-shadow-sm">
                {weddingDay}
              </span>
              <div className="w-12 h-[1px] bg-current opacity-40"></div>
            </motion.div>

            {/* Year fades in and slides up slightly */}
            <motion.span 
              variants={{ 
                hidden: { opacity: 0, y: 10 }, 
                visible: { opacity: 0.9, y: 0 } 
              }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="text-xs uppercase tracking-[0.4em] mt-4"
            >
              {weddingYear}
            </motion.span>
          </motion.div>
          )}

          <div className="absolute bottom-3 left-3 w-20 h-20 z-20 pointer-events-none">
            <Image src={invitationData.waxSealUrl || "/wax-seal.png"} alt="Sello de cera" fill sizes="80px" className="object-contain" />
          </div>
        </div>
      </section>

      {/* 2. PROGRAM OF THE DAY */}
      {features.multiEventSchedule && invitationData.timelineItems && (
        <section className="py-16 px-6">
          <h2 className="text-4xl font-script italic text-center mb-12" style={{ color: accentColor }}>
            {invitationData.timelineTitle || "Programa del Día"}
          </h2>

          <div className="relative">
            {/* Vertical Timeline Line */}
            <div className="absolute left-1/4 top-0 bottom-0 w-px bg-gray-300"></div>
            {/* Top Heart on Timeline */}
            <div className="absolute left-1/4 top-0 -translate-x-1/2 -translate-y-1/2" style={{ color: accentColor }}>
              ♥
            </div>

            <div className="space-y-12">
              {invitationData.timelineItems.map((item: TimelineItem, index: number) => (
                <div className="flex items-center" key={index}>
                  <div className="w-1/4 flex justify-center z-10 py-2" style={{ backgroundColor: bgColor }}>
                    <div className="relative w-12 h-12">
                      <Image
                        src={getTimelineIcon(item.title, index)}
                        alt={item.title}
                        fill
                        sizes="48px"
                        className="object-contain"
                      />
                    </div>
                  </div>
                  <div className="w-3/4 pl-6 text-center">
                    <h3 className="text-2xl font-script italic" style={{ color: accentColor }}>{item.title}</h3>
                    <p className="text-xl mt-1">{item.time}</p>
                    {item.location && <p className="text-[15px] font-serif font-light text-gray-500 mt-1 leading-relaxed tracking-[0.04em]"><TextWithBreaks text={item.location} /></p>}
                    {toMapLink(item.mapLink) && (
                      <a
                        href={toMapLink(item.mapLink)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center min-h-11 px-5 py-3 rounded-full text-xs font-semibold tracking-widest shadow-sm transition-transform hover:scale-105 active:scale-95"
                        style={{
                          backgroundColor: buttonTextColor,
                          color: accentColor
                        }}
                      >
                        UBICACIÓN
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 2.5. OUR STORY / GALLERY */}
      {features.gallery && galleryImages && (
        <section className="py-16 px-6">
          <AnimatedSection>
            <h2 className="text-4xl font-script italic text-center mb-12" style={{ color: accentColor }}>
              {invitationData.galleryTitle || "Nuestra Historia"}
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {galleryImages.map((src: string, index: number) => (
                <motion.div
                  key={index}
                  className="relative aspect-[3/4] rounded-lg overflow-hidden shadow-lg cursor-pointer"
                  whileHover={{ scale: 1.05 }}
                  transition={{ duration: 0.3 }}
                  onClick={() => handleImageClick(src)}
                >
                  <Image
                    src={src}
                    alt={`Foto de la galería ${index + 1}`}
                    fill
                    sizes="(max-width: 448px) 50vw, 224px"
                    className="object-cover"
                  />
                </motion.div>
              ))}
            </div>
          </AnimatedSection>
        </section>
      )}

      {/* 3. VENUE SECTION */}
      <section className="text-center pt-12 pb-0 flex flex-col items-center relative overflow-hidden" style={{backgroundColor: accentColor, color: buttonTextColor}}>
        <h2 className="text-5xl font-script italic mb-6">{invitationData.locationName || "Ubicación"}</h2>
        <p className="px-8 text-sm leading-relaxed mb-8"><TextWithBreaks text={invitationData.receptionText || "Nuestra boda se llevará a cabo en:<br />Villa Cantacuzino,<br />Valle de Guadalupe, Baja California, México.<br />¡Esperamos verlos allí para celebrar juntos!"} /></p>
        {mapsLink && (
          <a
            href={mapsLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center min-h-11 px-8 py-3 rounded-full text-xs font-semibold tracking-widest shadow-md hover:opacity-90 active:scale-95 transition"
            style={{ backgroundColor: buttonTextColor, color: accentColor }}
          >
            Abrir en Maps
          </a>
        )}

        {/* Venue image */}
        <div
          className="w-full mt-8 relative overflow-hidden"
          style={{ height: `${venueImageHeight}px` }}
        >
          <Image
            src={invitationData.venueImageUrl || "/wedding-venue2.webp"}
            alt="Lugar de la boda"
            fill
            sizes="(max-width: 448px) 100vw, 448px"
            className="object-cover"
            style={{ transform: `translate(${venueImageOffsetX}px, ${venueImageOffsetY}px)` }}
          />
        </div>
      </section>

      {/* 4. DRESS CODE */}
      {features.dressCode && (
        <section className="pb-16">
          <div className="px-6 pt-10 text-center">
            <h2 className="text-4xl font-script italic mb-6" style={{color: accentColor}}>
              {invitationData.dressCodeTitle || "Código de Vestimenta"}
            </h2>

            <p 
              className="text-[15px] font-serif font-light text-gray-600 mb-8 leading-8 tracking-[0.045em]" 
            >
              <TextWithBreaks text={invitationData.dressCodeDetails || "Te pedimos asistir con vestimenta formal<br />para celebrar juntos este gran día."} />
            </p>

            {/* Attire columns: each shows when it has a description or an inspiration link */}
            {(womenAttire || dressCodeWomenLink || menAttire || dressCodeMenLink) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mt-8">
                {[
                  { label: 'Mujeres', text: womenAttire, link: dressCodeWomenLink },
                  { label: 'Hombres', text: menAttire, link: dressCodeMenLink },
                ]
                  .filter(({ text, link }) => text || link)
                  .map(({ label, text, link }) => (
                    <div key={label} className="flex flex-col items-center">
                      <p className="font-script italic text-2xl mb-2" style={{ color: accentColor }}>{label}</p>
                      {text && (
                        <p className="text-[15px] font-serif font-light text-gray-600 leading-7 mb-3 max-w-xs">
                          <TextWithBreaks text={text} />
                        </p>
                      )}
                      {link && (
                        <a
                          href={link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center min-h-11 px-6 py-3 rounded-full text-xs font-semibold tracking-widest uppercase shadow-md hover:opacity-85 active:scale-95 transition duration-300"
                          style={{ backgroundColor: accentColor, color: buttonTextColor }}
                        >
                          Ver inspiración
                        </a>
                      )}
                    </div>
                  ))}
              </div>
            )}

          </div>
        </section>
      )}

      {/* 5. WISHES & GIFTS */}
      {(giftRegistryLink || giftMessage) && (
      <section className="py-16 px-4 relative">
        {/* Gift Card */}
        <div className="bg-[#fcfaf2] rounded-lg p-8 shadow-md relative max-w-sm mx-auto mb-8 z-10 rotate-1">
          <div className="absolute -top-6 left-1/2 -translate-x-1/2">
            <Image
              src={invitationData.giftIconUrl || "/green-gift.png"}
              alt="Ícono de regalo"
              width={48}
              height={48}
              className="object-contain"
            />
          </div>

          <h3 className="text-3xl font-script italic text-center mb-4 mt-2" style={{color: accentColor}}>{invitationData.giftTitle || 'Mesa de Regalos'}</h3>

          {giftMessage && (
            <div className="text-center text-[15px] font-serif font-light text-gray-600 space-y-6 leading-8 tracking-[0.04em]">
              <p><TextWithBreaks text={giftMessage} /></p>
            </div>
          )}

          {giftRegistryLink && (
            <a
              href={giftRegistryLink}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 w-full inline-flex items-center justify-center min-h-11 px-6 py-3 rounded-full text-xs font-semibold tracking-widest shadow-md hover:opacity-90 active:scale-95 transition"
              style={{ backgroundColor: accentColor, color: buttonTextColor }}
            >
              IR A LA MESA DE REGALOS
            </a>
          )}
        </div>
      </section>
      )}

      <Lightbox
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        imageUrl={selectedImage}
      />

      {/* Dedicated Add To Calendar Section before RSVP */}
      {invitationData.event_date && (
        <section className="py-20 px-6 text-center">
          <AnimatedSection>
            <div className="max-w-md mx-auto">
              <div className="flex flex-col items-center">
                <div 
                  className="w-12 h-12 rounded-full flex items-center justify-center mb-4 shadow-sm"
                  style={{ backgroundColor: `${accentColor}18`, color: accentColor }}
                >
                  <Calendar className="w-5 h-5" />
                </div>
                <p className="text-xs tracking-[0.35em] uppercase font-serif mb-2" style={{ color: accentColor }}>
                  Acompáñanos
                </p>
                <h3 className="text-3xl font-script italic mb-3" style={{ color: accentColor }}>
                  Agendar Nuestra Boda
                </h3>
                <p className="text-xs uppercase tracking-widest text-stone-600 mb-8 max-w-xs leading-relaxed font-light">
                  Añade este día tan especial a tu calendario móvil para celebrar juntos nuestro amor.
                </p>
                <AddToCalendar
                  event={getCalendarEventFromData(invitationData)}
                  primaryColor={accentColor}
                  textColor="#ffffff"
                  variant="pill"
                  buttonText="Añadir al Calendario"
                />
              </div>
            </div>
          </AnimatedSection>
        </section>
      )}

      {onRsvpClick && (
        <section className="py-16 px-6 text-center">
          <AnimatedSection>
            <div className="max-w-md mx-auto">
                <RsvpTrigger onClick={onRsvpClick} primaryColor={accentColor} textColor={primaryText} />
            </div>
          </AnimatedSection>
        </section>
      )}
    </div>
  );
}