// src/components/editor/form-sections/MainDetailsSection.tsx
"use client";

import { TemplateConfig } from '@/lib/custom_types';
import { EditorData } from '@/lib/custom_types';
import TextInput from '../shared/TextInput';
import TextareaInput from '../shared/TextareaInput';
import DateTimePicker from '../shared/DateTimePicker';
import TimePicker from '../shared/TimePicker';
import PortraitImageUploader from '../shared/PortraitImageUploader';
import HeroImageUploader from '../shared/HeroImageUploader';
import { isUrl } from '@/lib/links';
import { getFocalPoint } from '@/lib/focal';

type MainDetailsSectionProps = {
  data: EditorData;
  template: TemplateConfig;
  onFieldChange: (field: string, value: string) => void;
  onMultipleFieldsChange: (fields: Record<string, string>) => void;
};

export default function MainDetailsSection({ data, template, onFieldChange, onMultipleFieldsChange }: MainDetailsSectionProps) {
  const { features: templateFeatures, defaultData } = template;
  const isBabyShower = defaultData.babyName !== undefined;
  const hasMap = templateFeatures.multiEventSchedule;
  const addressIsLink = isUrl(data.mainVenueAddress);

  return (
    <div className="p-8 space-y-6 bg-white">
      {(defaultData.hero_image_url !== undefined || defaultData.family_image_url !== undefined) && (
        <HeroImageUploader
          label={defaultData.family_image_url ? "Foto familiar" : "Foto de portada"}
          value={defaultData.family_image_url ? data.family_image_url : data.hero_image_url}
          onChange={(url) => onFieldChange(defaultData.family_image_url ? 'family_image_url' : 'hero_image_url', url)}
          focalPoint={getFocalPoint(data)}
          onFocalPointChange={(value) => onFieldChange('heroFocalPoint', value)}
        />
      )}

      {defaultData.photoUrl !== undefined && (
        <PortraitImageUploader
          label="Foto de retrato"
          value={data.photoUrl}
          onChange={(url) => onFieldChange('photoUrl', url)}
          focalPoint={getFocalPoint(data)}
          onFocalPointChange={(value) => onFieldChange('heroFocalPoint', value)}
        />
      )}

      {defaultData.heroTitle !== undefined && (
        <div className="space-y-2">
          <TextInput 
            label="Título principal"
            placeholder="p. ej., ¡Reserva la fecha!"
            value={data.heroTitle} 
            onChange={(val) => onFieldChange('heroTitle', val)} 
          />
        </div>
      )}

      {/* Names */}
      <div className="space-y-2">
        {isBabyShower ? (
          <TextInput
            label="Nombre del bebé"
            placeholder="p. ej., Daniel"
            value={data.babyName}
            onChange={(val) => onFieldChange('babyName', val)}
          />
        ) : (
          <TextInput
            label="Nombre del festejado(s)"
            placeholder="p. ej., Ana y Carlos"
            value={data.heroNames}
            onChange={(val) => onFieldChange('heroNames', val)}
          />
        )}
      </div>

      {defaultData.eventDescription !== undefined && (
        <div className="space-y-2">
          <TextareaInput
            label="Descripción del evento"
            placeholder="p. ej., Acompáñanos a celebrar..."
            value={data.eventDescription}
            onChange={(val) => onFieldChange('eventDescription', val)}
          />
        </div>
      )}

      {defaultData.heroSubtitle !== undefined && (
        <div className="space-y-2">
          <TextareaInput
            label="Subtítulo de la portada"
            placeholder="p. ej., Acompáñanos a celebrar la dulce espera de nuestro bebé..."
            value={data.heroSubtitle}
            onChange={(val) => onFieldChange('heroSubtitle', val)}
          />
        </div>
      )}

      {defaultData.parentsNames !== undefined && (
        <div className="space-y-2">
          <TextInput
            label="Nombres de los papás"
            placeholder="p. ej., Juan Pérez y María López"
            value={data.parentsNames}
            onChange={(val) => onFieldChange('parentsNames', val)}
          />
        </div>
      )}

      {defaultData.parentsDescription !== undefined && (
        <div className="space-y-2">
          <TextareaInput
            label="Descripción de los papás"
            placeholder="p. ej., unas palabras sobre los papás del festejado"
            value={data.parentsDescription}
            onChange={(val) => onFieldChange('parentsDescription', val)}
          />
        </div>
      )}

      {/* Event Date */}
      <div className="space-y-2">
        <DateTimePicker
          label="Fecha del evento"
          value={data.event_date || ''}
          onChange={(val) => onFieldChange('event_date', val)}
        />
      </div>

      {/* START TIME */}
      {defaultData.startTime !== undefined && (
        <div className="space-y-2">
          <TimePicker
            label="Hora de inicio"
            value={data.startTime || ''}
            onChange={(val) => onFieldChange('startTime', val)}
          />
        </div>
      )}

      {/* END TIME */}
      {defaultData.endTime !== undefined && (
        <div className="space-y-2">
          <TimePicker
            label="Hora de término"
            value={data.endTime || ''}
            onChange={(val) => onFieldChange('endTime', val)}
          />
        </div>
      )}

      {/* RSVP Date Text */}
      {defaultData.rsvpDateText !== undefined && (
        <div className="space-y-2">
          <TextInput
            label="Fecha límite para confirmar asistencia"
            placeholder="p. ej., 15 de julio"
            value={data.rsvpDateText}
            onChange={(val) => onFieldChange('rsvpDateText', val)}
          />
        </div>
      )}

      {/* Generic Location - shown for non-map templates */}
      {!hasMap && !isBabyShower && (
        <div className="space-y-2">
          <TextInput
            label="Ubicación"
            placeholder="p. ej., Mi casa, Blvd. 123, Ciudad, Estado"
            value={defaultData.locationName ? data.locationName : data.location}
            onChange={(val) => onFieldChange(defaultData.locationName ? 'locationName' : 'location', val)}
          />
        </div>
      )}

      {/* Date Subtitle */}
      {defaultData.dateSubtitle !== undefined && (
        <div className="space-y-2">
          <TextInput
            label="Subtítulo de la sección de fecha"
            placeholder="p. ej., ¡No podemos esperar a verte!"
            value={data.dateSubtitle}
            onChange={(val) => onFieldChange('dateSubtitle', val)}
          />
        </div>
      )}

      {/* Graduation Specifics */}
      {templateFeatures.futurePlans && (
        <div className="space-y-2">
          <TextInput 
            label="Grado académico"
            placeholder="p. ej., Licenciatura en Ingeniería Civil"
            value={data.degreeType} 
            onChange={(val) => onFieldChange('degreeType', val)} 
          />
        </div>
      )}

      {/* Corporate City */}
      {defaultData.venue_city !== undefined && (
        <div className="space-y-2">
          <TextInput 
            label="Ciudad del evento"
            placeholder="p. ej., Guadalajara, Jalisco"
            value={data.venue_city} 
            onChange={(val) => onFieldChange('venue_city', val)} 
          />
        </div>
      )}

      {/* Map-related fields */}
      {(hasMap || isBabyShower) && (
        <div className="space-y-4 pt-4 border-t border-slate-50">
          {defaultData.locationName !== undefined && (
            <div className='space-y-2'>
              <TextInput 
                label="Nombre del lugar"
                placeholder="p. ej., El Gran Salón"
                value={data.locationName} 
                onChange={(val) => onFieldChange('locationName', val)} 
              />
            </div>
          )}

          <div className='space-y-2'>
            <TextInput 
              label="Dirección del lugar"
              placeholder="p. ej., Av. Reforma 123, Col. Centro, CDMX"
              value={addressIsLink ? '' : data.mainVenueAddress} 
              onChange={(val) => onFieldChange('mainVenueAddress', val)} 
            />
            <p className="text-xs text-slate-500">
              Escribe la dirección completa. Se usa para mostrar el mapa en la invitación.
            </p>
            {addressIsLink && (
              <div className="flex items-start justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <span>Tenías un enlace de Google Maps en la dirección. Muévelo al campo de enlace y escribe la dirección para que el mapa se muestre correctamente.</span>
                <button
                  type="button"
                  onClick={() => onMultipleFieldsChange({ mainVenueMapUrl: data.mainVenueAddress || '', mainVenueAddress: '' })}
                  className="shrink-0 rounded-md bg-amber-600 px-3 py-1.5 font-semibold text-white hover:bg-amber-700"
                >
                  Mover enlace
                </button>
              </div>
            )}
          </div>

          <div className='space-y-2'>
            <TextInput 
              label="Enlace de Google Maps (opcional)"
              placeholder="https://maps.app.goo.gl/..."
              value={typeof data.mainVenueMapUrl === 'string' ? data.mainVenueMapUrl : ''} 
              onChange={(val) => onFieldChange('mainVenueMapUrl', val)} 
            />
            <p className="text-xs text-slate-500">
              Si lo agregas, el botón &quot;Abrir en Maps&quot; llevará a este enlace exacto.
            </p>
          </div>
        </div>
      )}

      {/* Reception Details */}
      {defaultData.receptionText !== undefined && (
        <div className="space-y-4 pt-4 border-t border-slate-50">
          <div className='space-y-2'>
            <TextareaInput 
              label="Texto de la recepción"
              placeholder="p. ej., Acompáñanos a celebrar..."
              value={data.receptionText} 
              onChange={(val) => onFieldChange('receptionText', val)} 
            />
          </div>
        </div>
      )}
    </div>
  );
}