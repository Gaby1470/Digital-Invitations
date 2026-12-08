"use client";

import TextInput from '../shared/TextInput';

type AllergyTrackerSectionProps = {
  data: {
    allergyTrackerTitle?: string;
    allergyTrackerText?: string;
  };
  onFieldChange: (field: string, value: string) => void;
};

export default function AllergyTrackerSection({ data, onFieldChange }: AllergyTrackerSectionProps) {
  return (
    <div className="p-6 space-y-4">
      <TextInput
        label="Título"
        value={data.allergyTrackerTitle || ''}
        onChange={(value) => onFieldChange('allergyTrackerTitle', value)}
        placeholder="¿Tienes hambre? 🍕"
      />
      <TextInput
        label="Texto"
        value={data.allergyTrackerText || ''}
        onChange={(value) => onFieldChange('allergyTrackerText', value)}
        placeholder="¡Haznos saber sobre cualquier alergia cuando confirmes tu asistencia!"
      />
    </div>
  );
}
