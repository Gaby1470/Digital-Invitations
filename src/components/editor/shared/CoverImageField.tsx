"use client";

import { useState } from 'react';
import { Crosshair, Image as ImageIcon, Trash2, UploadCloud } from 'lucide-react';
import Modal from './Modal';
import ImageUploader from './ImageUploader';
import { toFocalPoint } from '@/lib/focal';

type CoverImageFieldProps = {
  label: string;
  value: string | undefined;
  onChange: (value: string) => void;
  /** CSS aspect ratio of the preview, e.g. "21/9" for covers or "13/18" for portraits. */
  aspect: string;
  previewClassName?: string;
  focalPoint?: string;
  onFocalPointChange?: (value: string) => void;
};

// Photo field with upload/replace/remove and an optional focal point ("what must stay visible").
export default function CoverImageField({
  label,
  value,
  onChange,
  aspect,
  previewClassName = 'w-full',
  focalPoint,
  onFocalPointChange,
}: CoverImageFieldProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPickingFocus, setIsPickingFocus] = useState(false);
  const [focusX, focusY] = (focalPoint || '50% 50%').split(' ').map((part) => parseFloat(part));

  const handlePreviewClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isPickingFocus || !onFocalPointChange) return;
    const rect = e.currentTarget.getBoundingClientRect();
    onFocalPointChange(toFocalPoint(((e.clientX - rect.left) / rect.width) * 100, ((e.clientY - rect.top) / rect.height) * 100));
  };

  return (
    <div className="space-y-2">
      <span className="flex items-center gap-2 text-sm font-medium text-gray-700">
        <ImageIcon size={16} className="text-gray-400" /> {label}
      </span>

      <div
        className={`relative overflow-hidden rounded-lg border-2 border-dashed border-slate-200 bg-slate-100 ${previewClassName} ${isPickingFocus ? 'cursor-crosshair' : ''}`}
        style={{ aspectRatio: aspect }}
        onClick={handlePreviewClick}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt={label} className="h-full w-full object-cover" style={{ objectPosition: focalPoint }} />
        ) : (
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="flex h-full w-full flex-col items-center justify-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-700"
          >
            <UploadCloud size={24} />
            Subir foto
          </button>
        )}
        {value && isPickingFocus && (
          <span
            className="pointer-events-none absolute h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-indigo-500/40 shadow-[0_0_0_9999px_rgba(0,0,0,0.25)]"
            style={{ left: `${focusX}%`, top: `${focusY}%` }}
          />
        )}
      </div>

      {value && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-gray-300 bg-white px-3 text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            <UploadCloud size={14} /> Cambiar foto
          </button>
          {onFocalPointChange && (
            <button
              type="button"
              onClick={() => setIsPickingFocus((on) => !on)}
              aria-pressed={isPickingFocus}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold ${
                isPickingFocus ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Crosshair size={14} /> {isPickingFocus ? 'Listo' : 'Ajustar encuadre'}
            </button>
          )}
          <button
            type="button"
            onClick={() => onChange('')}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-red-600 hover:bg-red-50"
          >
            <Trash2 size={14} /> Quitar
          </button>
        </div>
      )}
      {isPickingFocus && (
        <p className="text-xs text-indigo-700">
          Toca la parte de la foto que siempre debe verse (por ejemplo, las caras). Revisa el resultado en la vista previa.
        </p>
      )}

      <Modal title={label} isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <ImageUploader
          onImageUploaded={(url) => {
            onChange(url);
            setIsModalOpen(false);
          }}
        />
      </Modal>
    </div>
  );
}
