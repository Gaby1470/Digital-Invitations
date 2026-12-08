import { TemplateConfig } from "@/lib/custom_types";
import { EditorData } from "@/lib/custom_types";
import { parseEventDate } from "@/lib/format";

export type ChecklistItem = {
  id: "names" | "date" | "location" | "cover" | "link";
  label: string;
  done: boolean;
};

const hasText = (value: unknown) => typeof value === "string" && value.trim().length > 0;

// What a guest needs to find the event. Shown as progress in the editor and before publishing.
export function getInvitationChecklist(
  data: EditorData,
  template: TemplateConfig,
  slug?: string | null,
): ChecklistItem[] {
  const { defaultData } = template;
  const usesBabyName = defaultData.babyName !== undefined;
  const coverField = defaultData.family_image_url !== undefined
    ? "family_image_url"
    : defaultData.hero_image_url !== undefined
      ? "hero_image_url"
      : defaultData.photoUrl !== undefined
        ? "photoUrl"
        : null;

  const items: ChecklistItem[] = [
    {
      id: "names",
      label: usesBabyName ? "Nombre del bebé" : "Nombre del festejado(s)",
      done: hasText(usesBabyName ? data.babyName : data.heroNames),
    },
    { id: "date", label: "Fecha y hora", done: parseEventDate(data.event_date as string | undefined) !== null },
    {
      id: "location",
      label: "Lugar del evento",
      done: [data.locationName, data.location, data.mainVenueAddress].some(hasText),
    },
  ];

  if (coverField) {
    items.push({ id: "cover", label: "Foto de portada", done: hasText(data[coverField]) });
  }
  items.push({ id: "link", label: "Enlace personalizado", done: hasText(slug) });

  return items;
}
