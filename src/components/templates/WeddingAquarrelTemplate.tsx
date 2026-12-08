"use client";

import Image from "next/image";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { TimelineItem, DressCode, RecommendationItem, TemplateConfig, EditorData } from "@/lib/custom_types";
import { DressCodePreview } from "./shared/DressCodePreview";
import GiftSection from "./shared/GiftSection";
import Countdown from "./shared/Countdown";
import { RsvpTrigger } from "./shared/RsvpTrigger";
import { AddToCalendar } from "./shared/AddToCalendar";
import { getCalendarEventFromData } from "@/lib/calendar";
import { Calendar } from "lucide-react";
import { formatEventDate } from "@/lib/format";
import { getVenueMap } from "@/lib/links";
import { MapEmbed } from "./shared/MapEmbed";

function AnimatedSection({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-40px 0px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.75, delay, ease: [0.21, 0.45, 0.32, 0.9] }}
    >
      {children}
    </motion.div>
  );
}

// Extended TimelineItem to support our watercolor images
interface ExtendedTimelineItem extends TimelineItem {
  imageSrc?: string;
  imageAlt?: string;
}

type WeddingAquarrelTemplateProps = {
  template?: TemplateConfig;
  data?: EditorData;
  invitationId?: string;
  onRsvpClick?: () => void;
};

export default function WeddingAquarrelTemplate({
  template,
  data,
  invitationId,
  onRsvpClick,
}: WeddingAquarrelTemplateProps) {
  // Hardcoded defaults to showcase the specific design request
  const invitationData = {
    backgroundColor: "#FDFBF7",
    textColor: "#333333",
    primaryColor: "#A39171",
    heroTitle: "RESERVA LA FECHA",
    heroNames: "Mark & Lindsay",
    event_date: "2025-07-21T15:00:00.000Z",
    mainVenueAddress: "Willow Chapel, 93 Street, Toronto, ON",
    locationName: "Willow Chapel",
    timelineTitle: "Detalles de la Boda",
    guestCount: "2",
    galleryImages: [
        'https://images.unsplash.com/photo-1515934751635-481eff048a19?q=80&w=2070&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1523438885224-827e4c141d45?q=80&w=1974&auto=format&fit=crop',
        'https://images.unsplash.com/photo-1500964757637-c85e8a162699?q=80&w=2103&auto=format&fit=crop'
    ],
    timelineItems: [
      {
        title: "La Ceremonia",
        time: "3:00 PM",
        location: "Capilla de los Sauces, Av. de los Sauces 93, Guadalajara, Jal.",
        imageSrc: "/acuarela1.webp",
        imageAlt: "Acuarela de la ceremonia en la iglesia",
      },
      {
        title: "La Recepción",
        time: "5:00 PM (Cóctel) | 6:30 PM (Cena)",
        location: "Gran Salón, Av. de los Sauces 95, Guadalajara, Jal.",
        imageSrc: "/acuarela2.webp",
        imageAlt: "Acuarela de la cena de recepción",
      },
    ] as ExtendedTimelineItem[],
    ...data,
  };

  const venueMap = getVenueMap({
    address: invitationData.mainVenueAddress,
    mapUrl: invitationData.mainVenueMapUrl,
    name: invitationData.locationName,
    city: invitationData.venue_city,
  });

  const formattedDate = formatEventDate(invitationData.event_date, { day: "numeric", month: "long", year: "numeric" });

  return (
    <div
      className="w-full antialiased overflow-x-hidden selection:bg-stone-200"
      style={{
        backgroundColor: invitationData.backgroundColor,
        color: invitationData.textColor,
      }}
    >
      {/* Hero Section - Adapted for light sketch without dark overlay */}
      <section className="relative min-h-[100dvh] w-full flex flex-col justify-center items-center overflow-hidden py-20">
        <div className="z-10 text-center px-6 w-full max-w-2xl flex flex-col items-center">
          
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.2 }}
            className="relative w-full max-w-md aspect-[3/4] mb-8"
          >
            <Image
              src="/save-date-acuarela.jpg"
              alt="Ilustración de reserva la fecha"
              fill
              priority
              sizes="(max-width: 448px) 100vw, 448px"
              className="object-contain mix-blend-multiply"
            />
          </motion.div>

          <motion.p
            initial={{ opacity: 0, letterSpacing: "0.1em" }}
            animate={{ opacity: 1, letterSpacing: "0.25em" }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="uppercase text-sm mb-5 font-medium tracking-[0.25em] text-stone-500"
          >
            {invitationData.heroTitle}
          </motion.p>
          
          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.6 }}
            className="text-4xl sm:text-5xl md:text-6xl font-serif tracking-widest px-2 uppercase break-words max-w-full"
          >
            {invitationData.heroNames}
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.8 }}
            className="mt-8 text-sm tracking-[0.2em] uppercase leading-loose text-stone-600"
          >
            {formattedDate && <p>{formattedDate}</p>}
            <p>{invitationData.locationName}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1.1 }}
            className="mt-12 h-16 w-[1px] bg-stone-300 mx-auto"
          />
        </div>
      </section>

      {/* Timeline Section - Adapted to showcase watercolor images alongside text */}
      <section className="py-24 px-6 bg-transparent overflow-hidden">
        <div className="max-w-5xl mx-auto">
          <AnimatedSection>
            <h2
              className="text-3xl md:text-4xl font-serif text-center mb-20 tracking-wide uppercase"
              style={{ color: invitationData.textColor }}
            >
              {invitationData.timelineTitle}
            </h2>
          </AnimatedSection>

          <div className="relative pl-6 md:pl-0 space-y-20 md:space-y-32">
            <div
              className="absolute left-1.5 md:left-1/2 top-2 bottom-2 w-[1px] -translate-x-1/2"
              style={{ backgroundColor: `${invitationData.primaryColor}40` }}
            />

            {invitationData.timelineItems?.map(
              (item: ExtendedTimelineItem, index: number) => (
                <div
                  key={index}
                  className={`flex flex-col md:flex-row items-center gap-8 md:gap-16 ${
                    index % 2 === 0 ? "md:flex-row-reverse" : ""
                  }`}
                >
                  {/* Event Details Text Box */}
                  <div className="flex-1 w-full text-left">
                    <AnimatedSection delay={index * 0.05}>
                      <div
                        className={`p-8 rounded-sm shadow-sm border transition-transform duration-300 md:text-left ${
                          index % 2 === 0 ? "md:text-left" : "md:text-right"
                        }`}
                        style={{
                          borderColor: `${invitationData.primaryColor}20`,
                          backgroundColor: invitationData.backgroundColor,
                        }}
                      >
                        <h3
                          className="text-2xl sm:text-3xl font-script mb-4 italic"
                          style={{ color: invitationData.textColor }}
                        >
                          {item.title}
                        </h3>
                        <div className="space-y-2">
                          <span
                            className="font-sans text-xs tracking-widest uppercase block font-medium"
                            style={{ color: invitationData.primaryColor }}
                          >
                            {item.time}
                          </span>
                          <p
                            className="font-light text-sm tracking-wide leading-relaxed"
                            style={{ color: `${invitationData.textColor}90` }}
                          >
                            {item.location}
                          </p>
                        </div>
                      </div>
                    </AnimatedSection>
                  </div>

                  {/* Timeline Dot */}
                  <div
                    className="absolute left-0 md:static z-10 w-3 h-3 md:w-4 md:h-4 rounded-full border-[3px] md:border-4 shadow-sm mt-7 md:mt-0 -translate-x-1/2 md:translate-x-0"
                    style={{ backgroundColor: invitationData.primaryColor, borderColor: invitationData.backgroundColor }}
                  />

                  {/* Event Watercolor Image */}
                  <div className="flex-1 w-full relative aspect-[4/3] rounded-sm overflow-hidden shadow-md">
                     <AnimatedSection delay={index * 0.1}>
                        {item.imageSrc && (
                          <Image
                            src={item.imageSrc}
                            alt={item.imageAlt || "Imagen del itinerario"}
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                            className="object-cover"
                          />
                        )}
                     </AnimatedSection>
                  </div>
                </div>
              ),
            )}
          </div>
        </div>
      </section>

      {/* Map Section */}
      {(venueMap.embedSrc || venueMap.address || invitationData.locationName) && (
        <section className="w-full bg-white border-y border-stone-200 flex flex-col">
          {venueMap.embedSrc && (
            <div className="h-[45vh] w-full min-h-[320px] relative grayscale opacity-80 mix-blend-multiply">
              <MapEmbed src={venueMap.embedSrc} accentColor={invitationData.primaryColor} />
            </div>
          )}
          <div className="p-12 text-center" style={{ backgroundColor: invitationData.backgroundColor }}>
            <p className="text-xs tracking-[0.3em] uppercase font-bold text-stone-400 mb-3 font-sans">
              Ubicación
            </p>
            {invitationData.locationName && (
              <p className="text-2xl font-script italic mb-3 text-stone-800">
                {invitationData.locationName}
              </p>
            )}
            {venueMap.address && (
              <p className="text-sm tracking-wide text-stone-600 font-sans max-w-sm mx-auto leading-relaxed">
                {venueMap.address}
              </p>
            )}
            {venueMap.openUrl && (
              <a
                href={venueMap.openUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center justify-center min-h-11 px-8 py-3 rounded-full text-xs uppercase tracking-widest font-medium text-white transition hover:opacity-90 active:scale-95"
                style={{ backgroundColor: invitationData.primaryColor }}
              >
                Abrir en Maps
              </a>
            )}
          </div>
        </section>
      )}

{/* Gallery Section - Enhanced */}
      {invitationData.galleryImages && invitationData.galleryImages.length > 0 && (
        <section className="py-24 px-4 sm:px-6" style={{ backgroundColor: invitationData.backgroundColor }}>
          <div className="max-w-5xl mx-auto">
            <AnimatedSection>
              <h2
                className="text-3xl md:text-4xl font-serif text-center mb-12 tracking-wide uppercase"
                style={{ color: invitationData.textColor }}
              >
                Nuestros Momentos
              </h2>
            </AnimatedSection>
            
            {/* Enhanced Asymmetric Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
              {invitationData.galleryImages.map((src: string, index: number) => (
                <AnimatedSection 
                  key={index} 
                  delay={index * 0.1}
                >
                  <div className={index === 0 ? "col-span-2 md:col-span-1" : "col-span-1"}>
                    <div 
                      className={`relative overflow-hidden rounded-md shadow-sm border border-stone-200/50 transition-all duration-500 hover:shadow-lg hover:-translate-y-1 ${
                        // Taller aspect ratio for the mobile hero image, square for the rest
                        index === 0 ? "aspect-[4/5] md:aspect-[4/5]" : "aspect-square md:aspect-[4/5]"
                      }`}
                    >
                      <Image
                        src={src}
                        alt={`Foto de la galería ${index + 1}`}
                        fill
                        sizes="(max-width: 768px) 50vw, 33vw"
                        className="object-cover transition-transform duration-700 ease-in-out hover:scale-105"
                      />
                    </div>
                  </div>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Guest Count Section */}
      {invitationData.guestCount && (
      <section className="py-16 px-6 text-center" style={{ backgroundColor: invitationData.backgroundColor }}>
        <div className="max-w-md mx-auto">
          <AnimatedSection>
              <div className="inline-block border-y py-6 px-6 sm:px-16 border-stone-200">
                  <p className="text-sm uppercase tracking-[0.2em] sm:tracking-[0.3em] font-medium text-stone-600">
                      Hemos reservado {invitationData.guestCount} {String(invitationData.guestCount) === "1" ? "lugar" : "lugares"} en tu honor
                  </p>
              </div>
          </AnimatedSection>
        </div>
      </section>
      )}

      {/* Dedicated Add To Calendar Section before RSVP */}
      {invitationData.event_date && (
        <section className="py-20 px-6 text-center bg-stone-50/60 border-t border-stone-200/50">
          <div className="max-w-md mx-auto">
            <AnimatedSection>
              <div className="flex flex-col items-center">
                <div 
                  className="w-12 h-12 rounded-full flex items-center justify-center mb-4 shadow-sm"
                  style={{ backgroundColor: `${invitationData.primaryColor}18`, color: invitationData.primaryColor }}
                >
                  <Calendar className="w-5 h-5" />
                </div>
                <p className="text-xs tracking-[0.3em] uppercase text-stone-400 font-medium mb-2 font-serif">
                  Reserva la Fecha
                </p>
                <h3 
                  className="text-2xl md:text-3xl font-serif tracking-widest uppercase mb-3"
                  style={{ color: invitationData.textColor }}
                >
                  Agendar Nuestra Boda
                </h3>
                <p className="text-xs uppercase tracking-widest text-stone-500 mb-8 max-w-xs leading-relaxed font-light">
                  Añade este momento irrepetible a tu calendario móvil para acompañarnos a celebrar.
                </p>
                <AddToCalendar
                  event={getCalendarEventFromData(invitationData)}
                  primaryColor={invitationData.primaryColor}
                  textColor="#ffffff"
                  variant="solid"
                  buttonText="Añadir al Calendario"
                />
              </div>
            </AnimatedSection>
          </div>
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

