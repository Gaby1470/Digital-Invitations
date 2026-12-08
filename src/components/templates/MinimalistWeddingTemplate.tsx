"use client";

import Image from 'next/image';
import { motion, useInView, useScroll, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import { TimelineItem, DressCode, RecommendationItem, TemplateConfig, EditorData } from "@/lib/custom_types";
import { DressCodePreview } from "./shared/DressCodePreview";
import GiftSection from "./shared/GiftSection";
import Countdown from "./shared/Countdown";
import Lightbox from "./shared/Lightbox";
import { RsvpTrigger } from "./shared/RsvpTrigger";
import { AddToCalendar } from "./shared/AddToCalendar";
import { getCalendarEventFromData } from "@/lib/calendar";
import { Calendar } from "lucide-react";
import { formatEventDate } from "@/lib/format";
import { toExternalUrl, toMapLink, getVenueMap } from "@/lib/links";
import { getFocalPoint } from "@/lib/focal";
import { MapEmbed } from "./shared/MapEmbed";
import { CarouselDots } from "./shared/CarouselDots";

function FadeIn({
  children,
  delay = 0,
  direction = "up",
}: {
  children: React.ReactNode;
  delay?: number;
  direction?: "up" | "down" | "none";
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-40px" });

  return (
    <motion.div
      ref={ref}
      initial={{
        opacity: 0,
        y: direction === "none" ? 0 : direction === "up" ? 20 : -20,
      }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 1, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

type MinimalistWeddingTemplateProps = {
  template: TemplateConfig;
  data: EditorData;
  invitationId?: string;
  onRsvpClick?: () => void;
};

export default function MinimalistWeddingTemplate({
  template,
  data,
  invitationId,
  onRsvpClick,
}: MinimalistWeddingTemplateProps) {
  const { defaultData, features } = template;
  const invitationData = { ...defaultData, ...data };
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const heroRef = useRef(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const grayscaleValue = useTransform(
    scrollYProgress,
    [0, 0.4],
    ["grayscale(100%)", "grayscale(15%)"],
  );
  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);

  const venueMap = getVenueMap({
    address: invitationData.mainVenueAddress,
    mapUrl: invitationData.mainVenueMapUrl,
    name: invitationData.locationName,
    city: invitationData.venue_city,
  });
  const eventDateLabel = formatEventDate(invitationData.event_date, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const dressCode: DressCode | undefined = invitationData.dressCode;
  const dressCodeManUrl = toExternalUrl(dressCode?.pinterestUrlMan);
  const dressCodeWomanUrl = toExternalUrl(dressCode?.pinterestUrlWoman);
  const dressCodeLinks = [
    { href: dressCodeManUrl, label: "Inspiración para Hombres" },
    { href: dressCodeWomanUrl, label: "Inspiración para Mujeres" },
  ].filter((link) => link.href);

  return (
    <div
      className="w-full font-sans antialiased selection:bg-neutral-900 selection:text-white overflow-x-hidden"
      style={{
        backgroundColor: invitationData.backgroundColor || "#ffffff",
        color: invitationData.textColor || "#171717",
      }}
    >
      <Lightbox 
        isOpen={!!selectedImage}
        onClose={() => setSelectedImage(null)}
        imageUrl={selectedImage}
      />

      {/* Hero Section */}
      <section
        ref={heroRef}
        className="relative h-[100dvh] min-h-[580px] w-full flex flex-col justify-between items-center overflow-hidden px-6 py-12"
      >
        <motion.div
          className="absolute inset-0 z-0"
          style={{
            filter: grayscaleValue,
            scale: imageScale,
          }}
        >
          <Image
            src={
              invitationData.hero_image_url ||
              "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?q=80&w=2070&auto=format&fit=crop"
            }
            alt="Fondo de la boda"
            fill
            priority
            sizes="100vw"
            className="object-cover"
            style={{ objectPosition: getFocalPoint(invitationData) }}
          />
          <div className="absolute inset-0 bg-black/35" />
        </motion.div>

        {/* Top Header Label */}
        <div className="z-10 text-center mt-4">
          <FadeIn delay={0.2}>
            <p className="text-xs tracking-[0.5em] uppercase font-semibold text-white/60">
              {invitationData.heroTitle || "La boda de"}
            </p>
          </FadeIn>
        </div>

        {/* Typography Balance for Names */}
        <div className="z-10 text-center text-white w-full max-w-lg my-auto px-4">
          <FadeIn delay={0.5} direction="none">
            <h1 className="text-4xl sm:text-6xl md:text-8xl font-light tracking-tight leading-[1.15] lowercase">
              {invitationData.heroNames
                ?.split(" & ")
                .map((name: string, i: number, arr: string[]) => (
                  <span key={i} className="block">
                    {name}
                    {i < arr.length - 1 && (
                      <span className="block text-2xl my-2 text-white/40 font-script font-light">&</span>
                    )}
                  </span>
                ))}
            </h1>
          </FadeIn>

          <FadeIn delay={0.7}>
            <div className="mt-8">
              {invitationData.event_date && (
                <Countdown
                  targetDate={invitationData.event_date}
                  className="flex justify-center gap-4 sm:gap-6"
                  numberClassName="text-2xl sm:text-3xl font-light tracking-tight text-white"
                  labelClassName="text-xs uppercase tracking-[0.08em] text-white/50 block mt-1"
                />
              )}
            </div>
          </FadeIn>
        </div>

        {/* Bottom Date Anchor */}
        <div className="z-10 text-center w-full">
          <FadeIn delay={0.9}>
            <div className="flex items-center justify-center gap-4 text-white">
              <div className="h-[1px] w-8 bg-white/30" />
              <p className="text-sm tracking-widest uppercase font-light">
                {eventDateLabel}
              </p>
              <div className="h-[1px] w-8 bg-white/30" />
            </div>
          </FadeIn>
        </div>
      </section>
{/* Timeline Section */}
      {features.multiEventSchedule && (
        <section className="py-20 md:py-32 px-6 border-b border-neutral-100 bg-white">
          <div className="max-w-4xl mx-auto">
            <FadeIn>
              <p className="text-xs tracking-[0.4em] uppercase font-bold text-neutral-400 mb-16 text-center">
                Itinerario
              </p>
            </FadeIn>

            <div className="relative pl-4 md:pl-0">
              {/* Continuous Vertical Connecting Line */}
              <div className="absolute left-[21px] md:left-1/2 top-2 md:top-0 bottom-0 w-[1px] bg-neutral-200 md:-translate-x-1/2" />

              <div className="space-y-20 md:space-y-0">
                {invitationData.timelineItems?.map(
                  (item: TimelineItem, index: number) => {
                    return (
                      <FadeIn key={index} delay={index * 0.1}>
                        <div className="relative flex flex-col md:flex-row items-start md:items-center md:mb-24 last:mb-0">
                          
                          {/* Animated Timeline Node */}
                          <motion.div
                            initial={{ backgroundColor: "#ffffff", scale: 0.8 }}
                            whileInView={{ 
                              backgroundColor: invitationData.primaryColor || '#d27b00d7',
                              scale: 1.25 
                            }}
                            viewport={{ once: false, margin: "-40% 0px -40% 0px" }}
                            transition={{ duration: 0.5, ease: "easeOut" }}
                            className="absolute left-[-2px] md:left-1/2 top-[10px] md:top-1/2 w-3 h-3 rounded-full border-[1.5px] md:-translate-x-1/2 md:-translate-y-1/2 z-10 shadow-sm"
                            style={{ borderColor: invitationData.primaryColor || '#d27b00d7' }}
                          />

                          {/* Time Container */}
                          <div className="w-full md:w-1/2 pl-10 md:pl-0 md:pr-12 md:text-right mb-1 md:mb-0">
                             <p
                               className="text-2xl md:text-2xl font-light font-mono tracking-tight"
                               style={{ color: invitationData.primaryColor || "#737373" }}
                             >
                               {item.time}
                             </p>
                          </div>

                          {/* Content Container */}
                          <div className="w-full md:w-1/2 pl-10 md:pl-12 md:text-left pb-12 md:pb-0">
                            <h3 className="text-lg md:text-xl font-medium mb-1 tracking-tight">
                              {item.title}
                            </h3>
                            <p className="text-sm text-neutral-500 tracking-wide leading-relaxed">
                              {item.location}
                            </p>
                            {toMapLink(item.mapLink) && (
                              <a
                                href={toMapLink(item.mapLink)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1 inline-flex items-center min-h-11 text-xs font-bold tracking-widest uppercase w-fit transition-opacity hover:opacity-70 active:opacity-60"
                                style={{ color: invitationData.primaryColor || "#d27b00d7" }}
                              >
                                <span className="border-b pb-0.5" style={{ borderColor: `${invitationData.primaryColor || "#171717"}40` }}>
                                  Ver Ubicación
                                </span>
                              </a>
                            )}
                          </div>
                        </div>
                      </FadeIn>
                    );
                  }
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* GALLERY: Clean Horizontal Filmstrip */}
      {(invitationData.galleryImages?.length || 0) > 0 && (
        <section className="py-20 md:py-32 bg-neutral-50 border-b border-neutral-100">
          <FadeIn>
            <p className="text-xs tracking-[0.4em] uppercase font-bold text-neutral-400 mb-10 text-center">
              Momentos
            </p>
          </FadeIn>

          {/* Fixed mobile horizontal presentation with mask gradient */}
          <div ref={galleryRef} className="flex gap-4 overflow-x-auto snap-x snap-mandatory px-6 md:px-[25vw] no-scrollbar pb-6 [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
            {invitationData.galleryImages?.map((src: string, index: number) => (
              <div
                key={index}
                className="flex-none w-[80vw] max-w-[320px] md:max-w-[420px] snap-center cursor-pointer"
                onClick={() => setSelectedImage(src)}
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-white p-2.5 border border-neutral-200/60 shadow-sm rounded-md">
                  <Image
                    src={src}
                    alt="Foto de la galería"
                    fill
                    sizes="(max-width: 448px) 80vw, 420px"
                    className="object-cover filter grayscale contrast-[102%] hover:grayscale-0 transition-all duration-700 ease-out"
                  />
                </div>
              </div>
            ))}
          </div>
          <CarouselDots
            containerRef={galleryRef}
            count={invitationData.galleryImages?.length || 0}
            color={invitationData.textColor || "#171717"}
            className="mt-4"
          />
        </section>
      )}

      {/* Map Section */}
      {venueMap.embedSrc && (
        <section className="py-20 md:py-36 px-6">
          <div className="max-w-xl mx-auto space-y-6">
            <FadeIn direction="none">
              <div className="text-center">
                <p className="text-xs tracking-[0.4em] uppercase font-bold text-neutral-400 mb-3">
                  Ubicación
                </p>
                <h2 className="text-3xl font-light tracking-tight mb-2">
                  {invitationData.locationName}
                </h2>
                {venueMap.address && (
                  <p className="text-sm tracking-wider text-neutral-500 max-w-xs mx-auto leading-relaxed">
                    {venueMap.address}
                  </p>
                )}
              </div>
            </FadeIn>

            <FadeIn delay={0.2}>
              <div className="w-full aspect-[4/3] sm:aspect-[16/9] bg-neutral-100 filter grayscale border border-neutral-200 p-1 rounded-lg">
                <MapEmbed src={venueMap.embedSrc} accentColor={invitationData.textColor || "#171717"} />
              </div>
            </FadeIn>
          </div>
        </section>
      )}

      {/* Dress Code Section */}
      {dressCode && (
        <section className="py-24 px-6 bg-white">
          <div className="max-w-md mx-auto flex flex-col items-center text-center">
            <FadeIn>
              <span className="block w-[1px] h-16 bg-neutral-200 mx-auto mb-8" /> 

              <p className="text-xs tracking-[0.4em] uppercase font-bold text-neutral-400 mb-6">
                Código de Vestimenta
              </p>

              {dressCodeLinks.length > 0 ? (
                <div className={`w-full px-4 grid gap-3 ${dressCodeLinks.length > 1 ? "grid-cols-2" : "grid-cols-1 max-w-[220px] mx-auto"}`}>
                  {dressCodeLinks.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center min-h-11 px-3 py-2 rounded-full border text-xs tracking-wider uppercase leading-tight transition-opacity hover:opacity-70 active:scale-95"
                      style={{
                        borderColor: invitationData.primaryColor || "#111",
                        color: invitationData.primaryColor || "#111",
                      }}
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              ) : (
                <div className="w-full px-4">
                  <DressCodePreview
                    dressCode={{ ...dressCode, pinterestUrlMan: "", pinterestUrlWoman: "" }}
                    primaryColor={invitationData.primaryColor}
                    textColor={invitationData.textColor}
                  />
                </div>
              )}

              <span className="block w-[1px] h-16 bg-neutral-200 mx-auto mt-12" />
            </FadeIn>
          </div>
        </section>
      )}

      {/* Recommendations Section */}
      {features.recommendations &&
        (invitationData.recommendations?.length || 0) > 0 && (
          <section className="py-20 px-6">
            <div className="max-w-md mx-auto">
              <FadeIn>
                <p className="text-xs tracking-[0.4em] uppercase font-bold text-neutral-400 mb-10 text-center">
                  Hospedaje y Recomendaciones
                </p>
              </FadeIn>

              <div className="space-y-4">
                {invitationData.recommendations?.map(
                  (item: RecommendationItem, index: number) => (
                    <FadeIn key={index}>
                      <div className="p-6 rounded-lg bg-white border border-neutral-200/80 shadow-sm flex flex-col justify-between">
                        <div>
                          <h3 className="text-base font-semibold mb-1 tracking-tight">
                            {item.name}
                          </h3>
                          <p className="text-lg text-neutral-500 leading-relaxed mb-4">
                            {item.description}
                          </p>
                        </div>
                        {toExternalUrl(item.link) && (
                          <a
                            href={toExternalUrl(item.link)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-bold tracking-widest uppercase w-fit min-h-11 inline-flex items-center active:opacity-60"
                            style={{ color: invitationData.primaryColor || "#171717" }}
                          >
                            <span className="border-b pb-0.5" style={{ borderColor: `${invitationData.primaryColor || "#171717"}40` }}>
                              Visitar sitio web
                            </span>
                          </a>
                        )}
                      </div>
                    </FadeIn>
                  ),
                )}
              </div>
            </div>
          </section>
        )}

      {/* Gift Section */}
      <GiftSection
        giftUrl={invitationData.giftRegistryUrl}
        primaryColor={invitationData.primaryColor}
        textColor={invitationData.textColor}
      />

      {/* Guest Count Section */}
      <section className="py-24 px-6 bg-white text-center">
          <div className="max-w-md mx-auto">
              <FadeIn>
                  <p className="text-xs tracking-[0.4em] uppercase font-bold text-neutral-400 mb-6">
                      Asientos reservados
                  </p>
                  <div className="inline-block border-y border-neutral-200 py-4 px-12">
                      <p className="text-lg uppercase tracking-[0.3em] font-light">
                          {invitationData.guestCount || "2"} Invitados
                      </p>
                  </div>
              </FadeIn>
          </div>
      </section>

      {/* Dedicated Add To Calendar Section before RSVP */}
      {invitationData.event_date && (
        <section className="py-20 px-6 bg-neutral-50/80 border-t border-neutral-200/60 text-center">
          <div className="max-w-md mx-auto">
            <FadeIn>
              <div className="flex flex-col items-center">
                <div 
                  className="w-12 h-12 rounded-full flex items-center justify-center mb-4 shadow-sm"
                  style={{ backgroundColor: `${invitationData.primaryColor || '#171717'}12`, color: invitationData.primaryColor || '#171717' }}
                >
                  <Calendar className="w-5 h-5" />
                </div>
                <p className="text-xs tracking-[0.4em] uppercase font-bold text-neutral-400 mb-2">
                  Guarda la Fecha
                </p>
                <h3 className="text-2xl md:text-3xl font-light uppercase tracking-widest text-neutral-900 mb-3">
                  Agendar Nuestra Boda
                </h3>
                <p className="text-xs uppercase tracking-wider text-neutral-500 mb-8 max-w-xs leading-relaxed">
                  Para nosotros es un honor contar con tu presencia. Añade la fecha a tu calendario móvil.
                </p>
                <AddToCalendar
                  event={getCalendarEventFromData(invitationData)}
                  primaryColor={invitationData.primaryColor || "#171717"}
                  textColor="#ffffff"
                  variant="solid"
                  buttonText="Añadir al Calendario"
                />
              </div>
            </FadeIn>
          </div>
        </section>
      )}

      {onRsvpClick && (
        <section className="py-20 px-6 bg-neutral-50 border-t border-neutral-100">
            <div className="max-w-md mx-auto">
            <FadeIn>
                <RsvpTrigger onClick={onRsvpClick} primaryColor={invitationData.primaryColor} textColor={invitationData.textColor} />
            </FadeIn>
            </div>
        </section>
      )}
    </div>
  );
}