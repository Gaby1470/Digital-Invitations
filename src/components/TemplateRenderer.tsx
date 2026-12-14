// src/components/TemplateRenderer.tsx
"use client";

import { TemplateConfig } from "@/lib/custom_types";
import { EditorData } from "@/lib/custom_types";
import { MotionConfig } from "framer-motion";
import { TEMPLATE_COMPONENTS } from "./templates";
import { formatEventDate } from "@/lib/format";
import { AmbientAudioPlayer } from "./shared/AmbientAudioPlayer";
import EnvelopeGate from "./shared/EnvelopeGate";

type TemplateRendererProps = {
  templateId: string;
  template: TemplateConfig;
  data: EditorData;
  invitationId?: string;
  onRsvpClick?: () => void;
  // Only the public viewer shows the opening envelope; editor previews don't
  envelope?: boolean;
};

export default function TemplateRenderer({ templateId, template, data, invitationId, onRsvpClick, envelope = false }: TemplateRendererProps) {
  const rawId = templateId || "";
  const normalizedId = rawId
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-');

  const SelectedComponent = TEMPLATE_COMPONENTS[normalizedId];
  
  if (!SelectedComponent) {
    return (
      <div className="p-8 text-center bg-red-50 text-red-600 rounded-lg">
        <h2 className="text-xl font-bold">Template Component Not Found</h2>
        <p className="mt-2 text-sm">
          ID Received: <span className="font-mono font-bold">&quot;{rawId}&quot;</span>
        </p>
        <p className="mt-1 text-sm text-red-400">
          Normalized to: <span className="font-mono">&quot;{normalizedId}&quot;</span>
        </p>
      </div>
    );
  }

  const audioUrl = 
    (typeof data?.audioUrl === 'string' && data.audioUrl) || 
    (typeof template?.defaultData?.audioUrl === 'string' && template.defaultData.audioUrl) || 
    '';

  const primaryColor = 
    (typeof data?.primaryColor === 'string' && data.primaryColor) || 
    (typeof template?.defaultData?.primaryColor === 'string' && template.defaultData.primaryColor) || 
    undefined;

  const content = (
    <MotionConfig reducedMotion="user">
    <div className="relative">
      {audioUrl && (
        <AmbientAudioPlayer
          audioUrl={audioUrl}
          title={typeof data?.heroNames === 'string' ? `Música de ${data.heroNames}` : "Música Ambiental"}
          primaryColor={primaryColor}
        />
      )}
      <SelectedComponent template={template} data={data} invitationId={invitationId} onRsvpClick={onRsvpClick} />
    </div>
    </MotionConfig>
  );

  if (!envelope) return content;

  const pick = (...keys: string[]) => {
    for (const source of [data, template?.defaultData]) {
      for (const key of keys) {
        const value = source?.[key];
        if (typeof value === 'string' && value.trim()) return value;
        if (Array.isArray(value) && typeof value[0] === 'string' && value[0]) return value[0];
      }
    }
    return undefined;
  };

  const paperColor = pick('backgroundColor') || template?.palettes?.[0]?.background;
  const envelopeColor = primaryColor || template?.palettes?.[0]?.primary;
  // Baby shower templates show the baby's name instead of heroNames
  const names = /baby/i.test(template?.category || '') ? pick('babyName', 'heroNames') : pick('heroNames');
  const coverImage = pick('hero_image_url', 'heroImageUrl', 'photoUrl', 'galleryImages');
  const eventDate = formatEventDate(pick('event_date'), { day: '2-digit', month: '2-digit', year: 'numeric' })
    ?.replace(/\//g, ' • ');

  return (
    <EnvelopeGate
      names={names}
      accentColor={envelopeColor}
      paperColor={paperColor}
      date={eventDate}
      heading={getEnvelopeHeading(template?.category, names)}
      imageUrl={coverImage}
    >
      {content}
    </EnvelopeGate>
  );
}

function getEnvelopeHeading(category?: string, names?: string) {
  const c = (category || '').toLowerCase();
  if (c.includes('boda')) return names?.includes('&') ? '¡Nos casamos!' : '¡Estás invitado a nuestra boda!';
  if (c.includes('xv')) return '¡Mis XV años!';
  if (c.includes('graduaci')) return '¡Me gradúo!';
  if (c.includes('baby')) return 'Baby Shower';
  if (c.includes('bautiz')) return '¡Mi bautizo!';
  if (c.includes('cumple')) return '¡Vamos a celebrar!';
  return '¡Estás invitado!';
}
