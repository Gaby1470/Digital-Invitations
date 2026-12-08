// src/components/editor/form-sections/GiftRegistrySection.tsx
"use client";

import { EditorData } from '@/lib/custom_types';
import TextInput from '../shared/TextInput';
import TextareaInput from '../shared/TextareaInput';

type GiftRegistrySectionProps = {
  data: EditorData;
  onFieldChange: (field: string, value: string) => void;
};

export default function GiftRegistrySection({ data, onFieldChange }: GiftRegistrySectionProps) {
  return (
    <div className="p-6 space-y-6 bg-white">
      <div className="space-y-2">
        <TextInput
          label="Título de la sección de regalos"
          placeholder="p. ej., Mesa de regalos"
          value={data.giftTitle}
          onChange={(val) => onFieldChange('giftTitle', val)}
        />
      </div>
      <div className="space-y-2">
        <TextareaInput
          label="Mensaje de la sección de regalos"
          placeholder="p. ej., Tu presencia es nuestro mayor regalo..."
          value={data.giftMessage}
          onChange={(val) => onFieldChange('giftMessage', val)}
        />
      </div>
      <div className="space-y-2">
        <TextInput
          label="Texto del botón de regalos"
          placeholder="p. ej., Ver opciones de regalo"
          value={data.giftButtonText}
          onChange={(val) => onFieldChange('giftButtonText', val)}
        />
      </div>
      <div className="space-y-2">
        <TextInput
          label="Enlace de la mesa de regalos"
          placeholder="p. ej., https://www.amazon.com"
          value={data.giftRegistryUrl}
          onChange={(val) => onFieldChange('giftRegistryUrl', val)}
        />
      </div>
    </div>
  );
}