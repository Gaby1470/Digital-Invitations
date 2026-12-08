// src/components/editor/EditorForm.tsx
"use client";

import { useMemo, useState } from 'react';
import { produce } from 'immer';
import { AlertCircle, Check, CheckCircle2, Circle, Loader2 } from 'lucide-react';
import { TemplateConfig } from '@/lib/custom_types';
import { EditorData } from '@/lib/custom_types';
import { getInvitationChecklist } from '@/lib/checklist';

import MainDetailsSection from './form-sections/MainDetailsSection';
import ColorsAndStyleSection from './form-sections/ColorsAndStyleSection';
import DressCodeSection from './form-sections/DressCodeSection';
import GalleryEditor from './shared/GalleryEditor';
import EventScheduleSection from './form-sections/EventScheduleSection';
import GiftSection from './form-sections/GiftSection';
import GodparentsSection from './form-sections/ParentsAndGodparentsSection';
import CourtOfHonorSection from './form-sections/CourtOfHonorSection';
import ParentalNotesSection from './form-sections/ParentalNotesSection';
import AllergyTrackerSection from './form-sections/AllergyTrackerSection';
import GenderBettingSection from './form-sections/GenderBettingSection';
import RecommendationsSection from './form-sections/RecommendationsSection';
import FuturePlansSection from './form-sections/FuturePlansSection';
import CollapsibleSection from './shared/CollapsibleSection';
import Modal from './shared/Modal';
import ImageUploader from './shared/ImageUploader';
import TextInput from './shared/TextInput';
import SlugEditor from './SlugEditor';

export type SaveStatus = 'idle' | 'pending' | 'saving' | 'saved' | 'error';

type EditorFormProps = {
  data: EditorData;
  onDataChange: (data: EditorData) => void;
  template: TemplateConfig;
  invitationId: string;
  savedSlug: string;
  onSaveSlug: (slug: string) => Promise<string | null>;
  saveStatus: SaveStatus;
  saveError?: string;
  onRetrySave: () => void;
  onDone: () => void;
};

type StepId = 'datos' | 'diseno' | 'detalles' | 'compartir';

const STEPS: { id: StepId; label: string }[] = [
  { id: 'datos', label: 'Datos' },
  { id: 'diseno', label: 'Diseño' },
  { id: 'detalles', label: 'Detalles' },
  { id: 'compartir', label: 'Compartir' },
];

type SectionDef = { key: string; title: string; step: StepId; show: boolean; content: React.ReactNode };

export default function EditorForm({
  data,
  onDataChange,
  template,
  invitationId,
  savedSlug,
  onSaveSlug,
  saveStatus,
  saveError,
  onRetrySave,
  onDone,
}: EditorFormProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeStep, setActiveStep] = useState<StepId>('datos');
  const [openSection, setOpenSection] = useState<string | null>('main-details');

  const checklist = useMemo(() => getInvitationChecklist(data, template, savedSlug), [data, template, savedSlug]);
  const completed = checklist.filter((item) => item.done).length;

  const handleFieldChange = (field: string, value: unknown) => {
    onDataChange(produce(data, (draft: EditorData) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (draft as any)[field] = value;
    }));
  };

  const handleMultipleFieldsChange = (fields: Record<string, unknown>) => {
    onDataChange(produce(data, (draft: EditorData) => {
      for (const field in fields) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (draft as any)[field] = fields[field];
      }
    }));
  };

  const handleImageUploaded = (url: string) => {
    handleFieldChange('galleryImages', [...(data.galleryImages || []), url]);
    setIsModalOpen(false);
  };

  const allows = (section: string) => !template.formSections || template.formSections.includes(section);
  const { features } = template;

  const allSections: SectionDef[] = [
    {
      key: 'main-details', title: 'Datos Principales', step: 'datos', show: allows('main-details'),
      content: <MainDetailsSection data={data} template={template} onFieldChange={handleFieldChange} onMultipleFieldsChange={handleMultipleFieldsChange} />,
    },
    {
      key: 'schedule', title: 'Horario del Evento', step: 'datos', show: allows('event-schedule'),
      content: <EventScheduleSection data={data} onFieldChange={handleFieldChange} />,
    },
    {
      key: 'parents', title: 'Padres y Padrinos', step: 'datos', show: !!features.parentsAndGodparents,
      content: <GodparentsSection data={data} onFieldChange={handleFieldChange} />,
    },
    {
      key: 'court', title: 'Corte de Honor', step: 'datos', show: !!features.courtOfHonor,
      content: <CourtOfHonorSection data={data} onFieldChange={handleFieldChange} />,
    },
    {
      key: 'design', title: 'Colores y Música', step: 'diseno', show: allows('colors-and-style'),
      content: <ColorsAndStyleSection data={data} template={template} onFieldChange={handleFieldChange} onMultipleFieldsChange={handleMultipleFieldsChange} />,
    },
    {
      key: 'gallery', title: 'Galería de Fotos', step: 'diseno', show: allows('gallery') && !!features.gallery,
      content: (
        <div className="p-6 space-y-4">
          <GalleryEditor images={data.galleryImages || []} onImagesChange={(images) => handleFieldChange('galleryImages', images)} />
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="w-full min-h-11 text-center py-2 px-4 border-2 border-dashed border-gray-300 rounded-lg text-sm font-medium text-gray-600 hover:border-gray-400 hover:text-gray-800 transition"
          >
            Añadir foto
          </button>
        </div>
      ),
    },
    {
      key: 'dress-code', title: 'Código de Vestimenta', step: 'detalles', show: allows('dress-code') && !!data.dressCode,
      content: <DressCodeSection data={data} onFieldChange={handleFieldChange} />,
    },
    {
      key: 'gifts', title: 'Mesa de Regalos', step: 'detalles', show: data.giftRegistryUrl !== undefined,
      content: <GiftSection data={data} onFieldChange={handleFieldChange} />,
    },
    {
      key: 'travel', title: 'Hospedaje y Recomendaciones', step: 'detalles', show: !!features.recommendations,
      content: <RecommendationsSection data={data} onFieldChange={handleFieldChange} />,
    },
    {
      key: 'parental-notes', title: template.name === 'Sports Birthday' ? 'Notas del Entrenador' : 'Nota para los Papás', step: 'detalles', show: !!features.parentalNotes,
      content: <ParentalNotesSection data={data} onFieldChange={handleFieldChange} />,
    },
    {
      key: 'allergies', title: 'Alergias', step: 'detalles', show: !!features.allergyTracker,
      content: <AllergyTrackerSection data={data} onFieldChange={handleFieldChange} />,
    },
    {
      key: 'gender-game', title: 'Juego de Revelación', step: 'detalles', show: !!features.genderBetting,
      content: <GenderBettingSection data={data} onFieldChange={handleFieldChange} />,
    },
    {
      key: 'future-plans', title: 'Planes a Futuro', step: 'detalles', show: !!features.futurePlans,
      content: <FuturePlansSection data={data} onFieldChange={handleFieldChange} />,
    },
    {
      key: 'photo-wall', title: 'Fotos de los Invitados', step: 'detalles', show: !!features.socialMediaWall,
      content: (
        <div className="p-6">
          <TextInput
            label="Enlace del álbum compartido"
            value={data.photoSharingUrl || ''}
            onChange={(value) => handleFieldChange('photoSharingUrl', value)}
            placeholder="https://photos.app.goo.gl/..."
          />
          <p className="text-sm text-gray-500 mt-2">
            El enlace donde tus invitados pueden subir y ver fotos del evento.
          </p>
        </div>
      ),
    },
  ];
  const sections = allSections.filter((section) => section.show);

  const visibleSteps = STEPS.filter((step) => step.id === 'compartir' || sections.some((s) => s.step === step.id));
  const stepSections = sections.filter((section) => section.step === activeStep);

  const goToStep = (step: StepId) => {
    setActiveStep(step);
    setOpenSection(sections.find((s) => s.step === step)?.key ?? null);
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 border-r border-slate-200">
      <Modal title="Añadir foto" isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <ImageUploader onImageUploaded={handleImageUploaded} />
      </Modal>

      {/* Steps + progress */}
      <div className="shrink-0 border-b border-slate-200 bg-white px-3 pt-3">
        <div className="mb-2 flex items-center gap-3 px-1">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-indigo-500 transition-all duration-500"
              style={{ width: `${(completed / checklist.length) * 100}%` }}
            />
          </div>
          <span className="text-xs font-medium text-slate-500">{completed} de {checklist.length} listos</span>
        </div>
        <nav className="flex gap-1" role="tablist" aria-label="Pasos del editor">
          {visibleSteps.map((step, index) => (
            <button
              key={step.id}
              type="button"
              role="tab"
              aria-selected={activeStep === step.id}
              onClick={() => goToStep(step.id)}
              className={`flex-1 min-h-11 border-b-2 px-2 text-sm font-semibold transition ${
                activeStep === step.id ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <span className="mr-1 text-xs opacity-60">{index + 1}.</span>
              {step.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Editor Body */}
      <div className="flex-1 overflow-y-auto pb-10 custom-scrollbar">
        {activeStep === 'compartir' ? (
          <div className="divide-y divide-slate-100 bg-white">
            <div className="p-4 sm:p-6">
              <h3 className="text-lg font-semibold text-gray-900">Antes de compartir</h3>
              <p className="mt-1 text-sm text-gray-500">Lo que tus invitados necesitan para llegar a tu evento.</p>
              <ul className="mt-4 space-y-2">
                {checklist.map((item) => (
                  <li key={item.id} className="flex items-center gap-2 text-sm">
                    {item.done
                      ? <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
                      : <Circle className="h-5 w-5 shrink-0 text-slate-300" />}
                    <span className={item.done ? 'text-gray-700' : 'font-medium text-gray-900'}>{item.label}</span>
                    {!item.done && item.id !== 'link' && (
                      <button
                        type="button"
                        onClick={() => goToStep('datos')}
                        className="ml-auto text-xs font-semibold text-indigo-600 hover:underline"
                      >
                        Completar
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <SlugEditor invitationId={invitationId} savedSlug={savedSlug} onSave={onSaveSlug} />
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {stepSections.map((section) => (
              <CollapsibleSection
                key={section.key}
                title={section.title}
                isOpen={openSection === section.key}
                onToggle={() => setOpenSection(openSection === section.key ? null : section.key)}
              >
                {section.content}
              </CollapsibleSection>
            ))}
          </div>
        )}
      </div>

      {/* Save status footer */}
      <div className="shrink-0 p-3 sm:p-4 bg-white/90 backdrop-blur-sm border-t border-slate-200 flex items-center justify-between gap-3">
        <div className="min-w-0 text-sm" aria-live="polite">
          {(saveStatus === 'pending' || saveStatus === 'saving') && (
            <span className="inline-flex items-center gap-1.5 text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin" /> Guardando…
            </span>
          )}
          {saveStatus === 'saved' && (
            <span className="inline-flex items-center gap-1.5 text-emerald-600">
              <Check className="h-4 w-4" /> Cambios guardados
            </span>
          )}
          {saveStatus === 'idle' && <span className="text-slate-400">Se guarda automáticamente</span>}
          {saveStatus === 'error' && (
            <span className="inline-flex items-center gap-1.5 text-red-600">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span className="truncate">{saveError || 'No se pudo guardar.'}</span>
              <button type="button" onClick={onRetrySave} className="font-semibold underline">Reintentar</button>
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onDone}
          disabled={saveStatus === 'saving'}
          className="inline-flex h-12 shrink-0 items-center justify-center rounded-full bg-indigo-600 px-6 text-base font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 disabled:bg-indigo-400"
        >
          Listo
        </button>
      </div>
    </div>
  );
}
