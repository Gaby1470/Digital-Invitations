"use client";

import { MessageCircle } from "lucide-react";
import { AddToCalendar } from "@/components/templates/shared/AddToCalendar";
import { getCalendarEventFromData } from "@/lib/calendar";
import { parseEventDate } from "@/lib/format";
import { EditorData } from "@/lib/custom_types";

type RsvpSuccessActionsProps = {
  data: EditorData;
  accentColor: string;
  attending: boolean;
  shareUrl?: string;
};

// Next steps right after confirming: save the date and tell whoever is coming along.
export default function RsvpSuccessActions({ data, accentColor, attending, shareUrl }: RsvpSuccessActionsProps) {
  const hasDate = parseEventDate(data.event_date as string | undefined) !== null;
  if (!attending) return null;

  const names = typeof data.heroNames === "string" && data.heroNames ? data.heroNames : "el evento";
  const whatsappText = shareUrl
    ? `¡Ya confirmé mi asistencia a ${names}! Aquí está la invitación: ${shareUrl}`
    : `¡Ya confirmé mi asistencia a ${names}!`;

  return (
    <div className="mt-6 flex flex-col items-center gap-3">
      {hasDate && (
        <AddToCalendar
          event={getCalendarEventFromData(data)}
          primaryColor={accentColor}
          textColor="#ffffff"
          variant="pill"
          buttonText="Añadir al calendario"
        />
      )}
      <a
        href={`https://wa.me/?text=${encodeURIComponent(whatsappText)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gray-300 px-5 text-sm font-semibold text-gray-700 transition active:scale-95"
      >
        <MessageCircle className="h-4 w-4 text-[#25D366]" />
        Compartir por WhatsApp
      </a>
    </div>
  );
}
