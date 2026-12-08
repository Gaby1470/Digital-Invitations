"use client";

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import Image from "next/image";
import { TimelineItem, DressCode, RecommendationItem, TemplateConfig, EditorData } from "@/lib/custom_types";
import { DressCodePreview } from "./shared/DressCodePreview";
import GiftSection from "./shared/GiftSection";
import Countdown from "./shared/Countdown";
import { RsvpTrigger } from "./shared/RsvpTrigger";
import { AddToCalendar } from "./shared/AddToCalendar";
import { getCalendarEventFromData } from "@/lib/calendar";
import { Calendar } from "lucide-react";
import { toExternalUrl, toMapLink, getVenueMap } from "@/lib/links";
import { getFocalPoint } from "@/lib/focal";
import { MapEmbed } from "./shared/MapEmbed";
import { CarouselDots } from "./shared/CarouselDots";

interface ExtendedTimelineItem extends TimelineItem {
  imageSrc?: string;
}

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

type TimelineTemplateProps = {
  template: TemplateConfig;
  data: EditorData;
  invitationId?: string;
  onRsvpClick?: () => void;
};

export default function TimelineTemplate({
  template,
  data,
  invitationId,
  onRsvpClick,
}: TimelineTemplateProps) {
  const { features, defaultData } = template;
  const invitationData = { ...defaultData, ...data };
  const galleryRef = useRef<HTMLDivElement>(null);

  const venueMap = getVenueMap({
    address: invitationData.mainVenueAddress,
    mapUrl: invitationData.mainVenueMapUrl,
    name: invitationData.locationName,
    city: invitationData.venue_city,
  });

  const dressCode: DressCode | undefined = invitationData.dressCode;

  const imagesByIndex: string[] = [
    "/ceremonia-acuarela.png",
    "/recepcion-acuarela.png",
    "/cena-acuarela.png",
    "/torna-acuarela.png",
  ];

  const timelineItemsWithImages = invitationData.timelineItems?.map((item: TimelineItem, index: number) => ({
      ...item,
      imageSrc: imagesByIndex[index] || '',
  })) as ExtendedTimelineItem[];

  return (
    <div
      className="w-full antialiased overflow-x-hidden selection:bg-stone-100"
      style={{
        backgroundColor: invitationData.backgroundColor || "#fdfdfc",
        color: invitationData.textColor || "#171717",
      }}
    >
      {/* Hero Section */}
      <section className="relative h-[100dvh] min-h-[560px] w-full flex flex-col justify-center items-center overflow-hidden">
        <motion.div
          initial={{ scale: 1.05, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2 }}
          className="absolute inset-0 z-0"
        >
          <Image
            src={
              invitationData.hero_image_url ||
              "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80"
            }
            fill
            priority
            sizes="100vw"
            className="object-cover"
            style={{ objectPosition: getFocalPoint(invitationData) }}
            alt="Foto de portada de la boda"
          />
          <div className="absolute inset-0 bg-black/35 backdrop-blur-[1px]" />
        </motion.div>

        <div className="z-10 text-center text-white px-6 w-full max-w-xl">
          <motion.p
            initial={{ opacity: 0, letterSpacing: "0.1em" }}
            animate={{ opacity: 1, letterSpacing: "0.25em" }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="uppercase text-xs mb-5 font-medium tracking-[0.25em] opacity-90"
          >
            {invitationData.heroTitle || "Reserva la Fecha"}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.6 }}
            className="text-4xl sm:text-6xl md:text-8xl font-script italic tracking-tight px-2 leading-tight"
          >
            {invitationData.heroNames}
          </motion.h1>
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.8 }}
            className="mt-6"
          >
            {invitationData.event_date && (
              <Countdown 
                targetDate={invitationData.event_date}
                className="flex justify-center gap-3 sm:gap-6"
                numberClassName="text-3xl sm:text-4xl font-script text-white"
                labelClassName="text-xs uppercase tracking-wide sm:tracking-widest text-white/70 block mt-0.5"
              />
            )}
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1.1 }}
            className="mt-8 h-10 w-[1px] bg-white/60 mx-auto"
          />
        </div>
      </section>

      {/* Timeline Section */}
      {features.multiEventSchedule && (
        <section className="py-20 px-6 bg-white overflow-hidden">
          <div className="max-w-xl mx-auto">
            <AnimatedSection>
              <h2
                className="text-3xl md:text-5xl font-script text-center mb-16 italic"
                style={{ color: invitationData.textColor }}
              >
                {invitationData.timelineTitle || "La Celebración"}
              </h2>
            </AnimatedSection>

            <div className="relative space-y-12 md:space-y-24">
              {/* Perfectly centered timeline dot track */}
              <div
                className="absolute left-1/2 top-2 bottom-2 w-[1px] -translate-x-1/2"
                style={{ backgroundColor: `${invitationData.textColor}1A` }}
              />

              {timelineItemsWithImages?.map(
                (item: ExtendedTimelineItem, index: number) => (
                  <div
                    key={index}
                    // Enforce flex-row layout on all screen sizes to keep the images side-by-side
                    className={`flex flex-row items-center gap-4 sm:gap-8 ${index % 2 === 0 ? "flex-row-reverse" : ""}`}
                  >
                    {/* min-w-0 prevents flex items from overflowing when content is too long */}
                    <div className="flex-1 w-full min-w-0">
                      <AnimatedSection delay={index * 0.05}>
                        <div
                          // break-words ensures long unspaced strings wrap instead of breaking the layout
                          className={`p-4 sm:p-8 rounded-2xl border bg-white shadow-sm transition-transform duration-300 break-words ${
                            index % 2 === 0 ? "text-left" : "text-right"
                          }`}
                          style={{
                            borderColor: `${invitationData.textColor}12`,
                          }}
                        >
                          <span
                            className="font-mono text-xs tracking-wider sm:tracking-widest uppercase mb-1.5 block font-medium"
                            style={{ color: invitationData.primaryColor }}
                          >
                            {item.time}
                          </span>
                          <h3
                            className="text-xl sm:text-2xl font-script mb-1.5"
                            style={{ color: invitationData.textColor }}
                          >
                            {item.title}
                          </h3>
                          <p
                            className="font-light text-xs sm:text-sm"
                            style={{ color: `${invitationData.textColor}80` }}
                          >
                            {item.location}
                          </p>
                          {toMapLink(item.mapLink) && (
                            <a
                              href={toMapLink(item.mapLink)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-3 inline-flex items-center min-h-11 px-4 py-3 rounded-full border text-xs font-semibold tracking-wider uppercase transition hover:bg-black/5 active:scale-95"
                              style={{
                                borderColor: `${invitationData.primaryColor || invitationData.textColor}30`,
                                color: invitationData.primaryColor || invitationData.textColor,
                              }}
                            >
                              Ubicación
                            </a>
                          )}
                        </div>
                      </AnimatedSection>
                    </div>

                    {/* shrink-0 keeps the dot perfectly sized regardless of text length */}
                    <div
                      className="z-10 w-3 h-3 sm:w-4 sm:h-4 rounded-full border-[3px] sm:border-4 border-white shadow-sm shrink-0"
                      style={{ backgroundColor: invitationData.primaryColor }}
                    />

                    {/* Images are now visible on all sizes (hidden class removed) */}
                    <div className="flex-1 min-w-0">
                      <AnimatedSection delay={index * 0.1}>
                        {item.imageSrc && (
                            <Image
                              src={item.imageSrc}
                              alt={item.title}
                              width={192}
                              height={192}
                              sizes="(max-width: 640px) 80px, 192px"
                              className="object-contain mx-auto w-20 sm:w-48"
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
      )}

      {/* GALLERY */}
      {(invitationData.galleryImages?.length || 0) > 0 && (
        <section
          className="py-20 overflow-hidden"
          style={{ backgroundColor: `${invitationData.backgroundColor}60` }}
        >
          <AnimatedSection>
            <h2
              className="text-3xl font-script text-center mb-12 italic"
              style={{ color: invitationData.textColor }}
            >
              {invitationData.galleryTitle || "Momentos Capturados"}
            </h2>
          </AnimatedSection>

          <div ref={galleryRef} className="flex gap-5 overflow-x-auto snap-x snap-mandatory px-6 md:px-[20vw] no-scrollbar pb-6 items-center">
            {invitationData.galleryImages?.map((src: string, index: number) => (
              <motion.div
                key={index}
                className="flex-none w-[80vw] max-w-[310px] md:w-[380px] snap-center"
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-20px" }}
              >
                <div className="bg-white p-2.5 pb-8 shadow-md shadow-stone-900/5 border border-stone-200/50 rounded-sm">
                  <div className="relative aspect-[3/4] overflow-hidden rounded-xs bg-stone-50">
                    <Image
                      src={src}
                      alt={`Foto de la galería ${index + 1}`}
                      fill
                      sizes="(max-width: 768px) 80vw, 380px"
                      className="object-cover filter contrast-[98%] transition-all duration-500"
                    />
                  </div>
                  <div className="mt-3.5 flex justify-center items-center gap-1 opacity-40">
                    <div className="h-[1px] w-4 bg-stone-400" />
                    <span className="font-serif italic text-xs text-stone-600 tracking-wide">{index + 1}</span>
                    <div className="h-[1px] w-4 bg-stone-400" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          <CarouselDots
            containerRef={galleryRef}
            count={invitationData.galleryImages?.length ?? 0}
            color={invitationData.primaryColor || invitationData.textColor}
            className="mt-4"
          />
        </section>
      )}

      {/* Dress Code Section - Redesigned as an editorial block */}
      {dressCode && (
        <section className="pt-16 pb-8 px-6" style={{ backgroundColor: invitationData.backgroundColor || "#fdfdfc" }}>
          <div className="max-w-md mx-auto text-center border-y py-10" style={{ borderColor: `${invitationData.textColor}15` }}>
            <AnimatedSection>
              <p className="text-xs tracking-[0.3em] uppercase font-bold text-stone-400 mb-3 font-sans">
                Código de Vestimenta
              </p>
              <h2 className="text-3xl font-script text-center mb-6 italic" style={{ color: invitationData.textColor }}>
                Vestimenta
              </h2>
              <div className="w-full px-4">
                <DressCodePreview
                  dressCode={dressCode}
                  primaryColor={invitationData.primaryColor}
                  textColor={invitationData.textColor}
                />
              </div>
            </AnimatedSection>
          </div>
        </section>
      )}

      {/* Accommodations Block - Tightened spacing */}
      {features.recommendations &&
        (invitationData.recommendations?.length || 0) > 0 && (
          <section className="py-10 px-6">
            <div className="max-w-md mx-auto">
              <AnimatedSection>
                <h2 className="text-2xl font-script text-center mb-8 italic" style={{ color: invitationData.textColor }}>
                  Hospedaje y Recomendaciones
                </h2>
              </AnimatedSection>
              <motion.div
                className="space-y-4"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-100px" }}
                variants={{
                  visible: {
                    opacity: 1,
                    transition: { staggerChildren: 0.1 },
                  },
                  hidden: { opacity: 0 },
                }}
              >
                {invitationData.recommendations?.map(
                  (item: RecommendationItem, index: number) => (
                    <motion.div
                      key={index}
                      variants={{
                        visible: { opacity: 1, y: 0, transition: { duration: 0.75, ease: [0.21, 0.45, 0.32, 0.9] } },
                        hidden: { opacity: 0, y: 20 },
                      }}
                      className="p-6 rounded-2xl bg-white shadow-sm flex flex-col justify-between border w-full text-center sm:text-left"
                      style={{ borderColor: `${invitationData.textColor}0A` }}
                    >
                      <div>
                        <h3 className="text-xl font-script mb-2" style={{ color: invitationData.primaryColor }}>
                          {item.name}
                        </h3>
                        <p className="text-xs font-light leading-relaxed mb-4 opacity-80" style={{ color: invitationData.textColor }}>
                          {item.description}
                        </p>
                      </div>
                      {toExternalUrl(item.link) && (
                        <a
                          href={toExternalUrl(item.link)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs uppercase tracking-widest font-bold border-b w-fit mx-auto sm:mx-0 transition hover:opacity-60 active:scale-95 py-3 min-h-11 inline-flex items-center"
                          style={{ color: invitationData.primaryColor, borderColor: `${invitationData.primaryColor}30` }}
                        >
                          Visitar sitio web
                        </a>
                      )}
                    </motion.div>
                  ),
                )}
              </motion.div>
            </div>
          </section>
        )}

      {/* Map Section */}
      {venueMap.embedSrc && (
        <section className="w-full bg-white border-t border-stone-100 flex flex-col">
          <div className="h-[45vh] w-full min-h-[320px] relative grayscale">
            <MapEmbed src={venueMap.embedSrc} accentColor={invitationData.primaryColor || invitationData.textColor} />
          </div>
          <div className="p-8 bg-stone-50 border-b border-stone-100 text-center">
            <p className="text-xs tracking-[0.2em] uppercase font-bold text-stone-400 mb-2 font-sans">Ubicación</p>
            {invitationData.locationName && <p className="text-xl font-script italic mb-2">{invitationData.locationName}</p>}
            {venueMap.address && (
              <p className="text-xs tracking-wide text-stone-600 font-sans max-w-xs mx-auto leading-relaxed">
                {venueMap.address}
              </p>
            )}
            {venueMap.openUrl && (
              <a
                href={venueMap.openUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center justify-center min-h-11 px-6 py-3 rounded-full border text-xs font-semibold tracking-wider uppercase transition hover:bg-black/5 active:scale-95"
                style={{
                  borderColor: `${invitationData.primaryColor || invitationData.textColor}30`,
                  color: invitationData.primaryColor || invitationData.textColor,
                }}
              >
                Abrir en Maps
              </a>
            )}
          </div>
        </section>
      )}

      {/* Gift Section */}
      <GiftSection 
        giftUrl={invitationData.giftRegistryUrl}
        primaryColor={invitationData.primaryColor}
        textColor={invitationData.textColor}
        giftTitle={invitationData.giftTitle}
        giftMessage={invitationData.giftMessage}
      />

      {/* Dedicated Add To Calendar Section before RSVP */}
      {invitationData.event_date && (
        <section className="py-20 px-6 bg-stone-50 border-t border-stone-200/60 text-center">
          <div className="max-w-md mx-auto">
            <AnimatedSection>
              <div className="flex flex-col items-center">
                <div 
                  className="w-12 h-12 rounded-full flex items-center justify-center mb-4 shadow-sm"
                  style={{ backgroundColor: `${invitationData.primaryColor}15`, color: invitationData.primaryColor }}
                >
                  <Calendar className="w-5 h-5" />
                </div>
                <p className="text-xs tracking-[0.3em] uppercase font-bold text-stone-400 mb-2 font-sans">
                  Guarda la Fecha
                </p>
                <h3 
                  className="text-2xl md:text-3xl font-script italic mb-3"
                  style={{ color: invitationData.textColor }}
                >
                  Agendar Nuestro Gran Día
                </h3>
                <p className="text-xs tracking-wider text-stone-500 mb-8 max-w-xs leading-relaxed font-sans">
                  Nos encantaría que nos acompañes. Agrega la celebración a tu calendario para no perderte ningún momento.
                </p>
                <AddToCalendar
                  event={getCalendarEventFromData(invitationData)}
                  primaryColor={invitationData.primaryColor}
                  textColor="#ffffff"
                  variant="solid"
                  buttonText="Añadir a mi Calendario"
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