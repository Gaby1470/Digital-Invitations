"use client";

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { templateConfig } from '@/lib/templateConfig';
import type { TemplateConfig } from '@/lib/custom_types';

type GalleryTemplate = TemplateConfig & { id: string };

const categoryLabels: Record<string, string> = {
  Boda: 'Bodas',
  'XV Años': 'XV años',
  'Cumpleaños Infantil': 'Cumpleaños infantiles',
  'Baby Shower': 'Baby shower y revelación',
  Bautizo: 'Bautizos',
  Graduación: 'Graduaciones',
  General: 'Otros eventos',
};

const groupedTemplates = Object.entries(templateConfig).reduce<Record<string, GalleryTemplate[]>>(
  (groups, [id, template]) => {
    const category = id === 'baptism-ethereal' ? 'Bautizo' : template.category;
    (groups[category] ??= []).push({ ...template, id });
    return groups;
  },
  {},
);

const categories = Object.keys(groupedTemplates);
const totalTemplates = Object.keys(templateConfig).length;

export default function TemplatesClientPage() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});

  const visibleCategories = selectedCategory ? [selectedCategory] : categories;
  const visibleCount = selectedCategory ? groupedTemplates[selectedCategory].length : totalTemplates;

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50 dark:bg-gray-950">
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 top-0 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl dark:bg-indigo-900/20" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 top-48 h-96 w-96 rounded-full bg-pink-200/40 blur-3xl dark:bg-pink-900/10" />

      <section className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-indigo-100 px-4 py-1.5 text-sm font-semibold text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Diseños para momentos especiales
          </span>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-5xl md:text-6xl">
            Encuentra la invitación <span className="bg-gradient-to-r from-indigo-600 to-pink-500 bg-clip-text text-transparent">perfecta</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-gray-600 dark:text-gray-400 sm:text-lg sm:leading-8">
            Explora nuestros diseños, descubre cómo se ven y elige tu favorito para personalizarlo para tu celebración.
          </p>
        </div>

        <div className="mt-8 border-y border-gray-200/80 py-4 dark:border-gray-800">
          <p className="mb-3 text-sm font-semibold text-gray-700 dark:text-gray-300">Explora por ocasión</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar plantillas por ocasión">
            <button
              type="button"
              onClick={() => setSelectedCategory(null)}
              aria-pressed={selectedCategory === null}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                selectedCategory === null
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-gray-700 ring-1 ring-gray-200 hover:bg-indigo-50 dark:bg-gray-900 dark:text-gray-300 dark:ring-gray-700 dark:hover:bg-gray-800'
              }`}
            >
              Todas
            </button>
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                aria-pressed={selectedCategory === category}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                  selectedCategory === category
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-gray-700 ring-1 ring-gray-200 hover:bg-indigo-50 dark:bg-gray-900 dark:text-gray-300 dark:ring-gray-700 dark:hover:bg-gray-800'
                }`}
              >
                {categoryLabels[category] ?? category}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-6 text-sm text-gray-600 dark:text-gray-400" aria-live="polite">
          {visibleCount} {visibleCount === 1 ? 'diseño disponible' : 'diseños disponibles'}
        </p>

        <div className="mt-6 space-y-14">
          {visibleCategories.map((category, categoryIndex) => (
            <section key={category} aria-labelledby={`category-${category}`}>
              <div className="mb-5 flex items-center gap-4">
                <h2 id={`category-${category}`} className="text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
                  {categoryLabels[category] ?? category}
                </h2>
                <div className="h-px flex-1 bg-gray-200 dark:bg-gray-800" />
              </div>
              <div className="grid grid-cols-1 gap-5 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {groupedTemplates[category].map((template, index) => {
                  const imageSrc = template.thumbnail || template.defaultData.hero_image_url;
                  return (
                    <Link
                      key={template.id}
                      href={`/templates/${template.id}`}
                      className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 transition-shadow hover:shadow-xl hover:shadow-indigo-950/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600 dark:bg-gray-900 dark:ring-gray-800"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-800">
                        {imageSrc && !failedCovers[template.id] ? (
                          <Image
                            src={imageSrc}
                            alt=""
                            fill
                            quality={70}
                            sizes="(max-width: 419px) 100vw, (max-width: 1023px) 50vw, (max-width: 1279px) 33vw, 25vw"
                            loading={categoryIndex === 0 && index < 3 ? 'eager' : 'lazy'}
                            onError={() => setFailedCovers((previous) => ({ ...previous, [template.id]: true }))}
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <span className="flex h-full items-center justify-center px-4 text-center text-sm text-gray-500 dark:text-gray-400">
                            Imagen de portada no disponible
                          </span>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-400">
                          {categoryLabels[category] ?? category}
                        </p>
                        <h3 className="mt-2 text-lg font-bold leading-snug text-gray-900 dark:text-white">{template.name}</h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Diseño personalizable</p>
                        <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-indigo-700 group-hover:text-indigo-500 dark:text-indigo-400 dark:group-hover:text-indigo-300">
                          Ver diseño <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-16 rounded-3xl bg-indigo-50 px-6 py-8 dark:bg-indigo-950/40 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:px-8">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">¿Ya encontraste tu diseño favorito?</h2>
            <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-400">Conoce nuestros paquetes y empieza a crear tu invitación.</p>
          </div>
          <Link href="/pricing" className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:mt-0 sm:shrink-0">
            Ver precios <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
