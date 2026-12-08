// src/components/editor/shared/GalleryEditor.tsx
"use client";

import { useState } from 'react';
import { ChevronLeft, ChevronRight, GripVertical, Trash2 } from 'lucide-react';

type GalleryEditorProps = {
  images: string[];
  onImagesChange: (images: string[]) => void;
};

function move<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

// Drag to reorder on desktop; arrow buttons work everywhere (including touch).
export default function GalleryEditor({ images, onImagesChange }: GalleryEditorProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  if (images.length === 0) {
    return <p className="text-sm text-gray-500">Aún no hay fotos en la galería.</p>;
  }

  return (
    <div>
      <p className="mb-3 text-xs text-gray-500">Arrastra las fotos para cambiar el orden. La primera es la que se ve primero.</p>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {images.map((image, index) => (
          <li
            key={`${image}-${index}`}
            draggable
            onDragStart={(e) => {
              setDragIndex(index);
              e.dataTransfer.effectAllowed = 'move';
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setOverIndex(index);
            }}
            onDragLeave={() => setOverIndex((current) => (current === index ? null : current))}
            onDrop={(e) => {
              e.preventDefault();
              if (dragIndex !== null && dragIndex !== index) onImagesChange(move(images, dragIndex, index));
              setDragIndex(null);
              setOverIndex(null);
            }}
            onDragEnd={() => {
              setDragIndex(null);
              setOverIndex(null);
            }}
            className={`group relative overflow-hidden rounded-lg border-2 bg-gray-50 transition ${
              overIndex === index && dragIndex !== index ? 'border-indigo-500' : 'border-transparent'
            } ${dragIndex === index ? 'opacity-40' : ''}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt={`Foto ${index + 1}`} className="aspect-square w-full cursor-grab object-cover active:cursor-grabbing" />
            <span className="absolute left-1.5 top-1.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-black/60 px-1.5 text-xs font-semibold text-white">
              {index + 1}
            </span>
            <GripVertical className="absolute right-1.5 top-1.5 h-5 w-5 text-white drop-shadow" aria-hidden />
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/60 to-transparent p-1.5">
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => onImagesChange(move(images, index, index - 1))}
                  disabled={index === 0}
                  aria-label="Mover antes"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-gray-800 shadow disabled:opacity-30"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => onImagesChange(move(images, index, index + 1))}
                  disabled={index === images.length - 1}
                  aria-label="Mover después"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-gray-800 shadow disabled:opacity-30"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => onImagesChange(images.filter((_, i) => i !== index))}
                aria-label="Quitar foto"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-red-600 shadow"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
