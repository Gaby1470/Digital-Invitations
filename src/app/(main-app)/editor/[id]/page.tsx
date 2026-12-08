// src/app/editor/[id]/page.tsx
"use client";

import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'react-hot-toast';
import { useParams, useRouter } from 'next/navigation';
import { templateConfig } from '@/lib/templateConfig';
import PhonePreview from '@/components/editor/PhonePreview';
import { TemplateConfig } from '@/lib/custom_types';
import { EditorData } from '@/lib/custom_types';
import EditorForm, { type SaveStatus } from '@/components/editor/EditorForm';
import { EyeIcon, PencilSquareIcon } from '@heroicons/react/24/outline';

// Helper to safely parse JSON responses
async function safeJsonParse(response: Response) {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch (e) {
    console.error("Failed to parse JSON", text);
    return null;
  }
}

const AUTOSAVE_DELAY_MS = 1200;

// The slug is saved on its own (see SlugEditor) so half-typed links never go live.
function serializeData(data: EditorData) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { slug, ...rest } = data;
  return JSON.stringify(rest);
}

export default function EditorPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [invitationData, setInvitationData] = useState<EditorData | null>(null);
  const [template, setTemplate] = useState<TemplateConfig | null>(null);
  const [templateId, setTemplateId] = useState<string>('');
  const [savedSlug, setSavedSlug] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'editor' | 'preview'>('editor');
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [saveError, setSaveError] = useState('');
  const lastSavedRef = useRef<string>('');
  const inFlightRef = useRef<Promise<boolean> | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchInvitation = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/invitations/${id}`);
        if (!response.ok) { throw new Error('No encontramos esta invitación.'); }

        const inv = await safeJsonParse(response);
        if (!inv) { throw new Error('No se pudieron leer los datos de la invitación.'); }

        const templateConf = templateConfig[inv.template];
        if (!templateConf) { throw new Error('No se encontró la plantilla.'); }

        const data = { ...(inv.data || {}), slug: inv.slug };
        lastSavedRef.current = serializeData(data);
        setInvitationData(data);
        setSavedSlug(inv.slug || '');
        setTemplate(templateConf);
        setTemplateId(inv.template);
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : 'Ocurrió un error inesperado.');
      } finally {
        setLoading(false);
      }
    };

    fetchInvitation();
  }, [id]);

  const saveData = useCallback(async (data: EditorData): Promise<boolean> => {
    const serialized = serializeData(data);
    if (serialized === lastSavedRef.current) {
      setSaveStatus('saved');
      return true;
    }
    setSaveStatus('saving');
    try {
      const response = await fetch(`/api/invitations/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data }),
      });
      if (!response.ok) {
        const body = await safeJsonParse(response);
        throw new Error(body?.error || 'No se pudo guardar.');
      }
      lastSavedRef.current = serialized;
      setSaveStatus('saved');
      setSaveError('');
      return true;
    } catch (e: unknown) {
      setSaveStatus('error');
      setSaveError(e instanceof Error ? e.message : 'No se pudo guardar.');
      return false;
    }
  }, [id]);

  const flushSave = useCallback(async () => {
    if (inFlightRef.current) await inFlightRef.current;
    if (!invitationData) return true;
    inFlightRef.current = saveData(invitationData);
    const ok = await inFlightRef.current;
    inFlightRef.current = null;
    return ok;
  }, [invitationData, saveData]);

  // Debounced autosave whenever the content changes
  useEffect(() => {
    if (!invitationData || serializeData(invitationData) === lastSavedRef.current) return;
    setSaveStatus('pending');
    const timer = setTimeout(() => { void flushSave(); }, AUTOSAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [invitationData, flushSave]);

  // Warn before closing the tab with unsaved changes
  useEffect(() => {
    if (saveStatus !== 'pending' && saveStatus !== 'saving' && saveStatus !== 'error') return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [saveStatus]);

  const handleSaveSlug = async (slug: string): Promise<string | null> => {
    if (!invitationData) return 'No hay datos para guardar.';
    try {
      const response = await fetch(`/api/invitations/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: invitationData, slug }),
      });
      const body = await safeJsonParse(response);
      if (!response.ok) return body?.error || 'No se pudo guardar el enlace.';
      const newSlug = body?.slug || slug;
      lastSavedRef.current = serializeData(invitationData);
      setSavedSlug(newSlug);
      setInvitationData((current: EditorData | null) => (current ? { ...current, slug: newSlug } : current));
      toast.success('Enlace actualizado');
      return null;
    } catch {
      return 'No se pudo guardar el enlace. Revisa tu conexión.';
    }
  };

  const handleDone = async () => {
    const ok = await flushSave();
    if (ok) {
      router.push('/dashboard');
    } else {
      toast.error('No pudimos guardar tus últimos cambios. Intenta de nuevo.');
    }
  };

  if (loading) return <div className="flex items-center justify-center h-[calc(100dvh-5rem)] text-gray-500">Cargando editor…</div>;
  if (error) return <div className="flex items-center justify-center h-[calc(100dvh-5rem)] text-gray-700">{error}</div>;
  if (!invitationData || !template) return <div className="flex items-center justify-center h-[calc(100dvh-5rem)] text-gray-700">No se pudo cargar la invitación.</div>;

  return (
    <>
      <div className="bg-gray-100 h-[calc(100dvh-5rem)] overflow-hidden flex flex-col">
        {/* Mobile view toggle */}
        <div className="md:hidden shrink-0 p-2 bg-white border-b border-gray-200">
          <div className="grid grid-cols-2 gap-1 rounded-full bg-gray-100 p-1" role="tablist" aria-label="Modo del editor">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'editor'}
              onClick={() => setViewMode('editor')}
              className={`flex min-h-10 items-center justify-center gap-2 rounded-full text-sm font-semibold transition ${viewMode === 'editor' ? 'bg-white text-indigo-700 shadow-sm' : 'text-gray-600'}`}
            >
              <PencilSquareIcon className="w-5 h-5" />
              Editar
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'preview'}
              onClick={() => setViewMode('preview')}
              className={`flex min-h-10 items-center justify-center gap-2 rounded-full text-sm font-semibold transition ${viewMode === 'preview' ? 'bg-white text-indigo-700 shadow-sm' : 'text-gray-600'}`}
            >
              <EyeIcon className="w-5 h-5" />
              Vista previa
            </button>
          </div>
        </div>

        <div className="max-w-screen-2xl w-full mx-auto flex-1 min-h-0 md:grid md:grid-cols-3 lg:grid-cols-2 gap-6 md:p-4">
          <div className={`md:col-span-1 lg:col-span-1 h-full min-h-0 ${viewMode !== 'editor' && 'hidden md:block'}`}>
            <div className="h-full bg-white shadow-lg md:rounded-2xl overflow-hidden">
              <EditorForm
                data={invitationData}
                onDataChange={setInvitationData}
                template={template}
                invitationId={id}
                savedSlug={savedSlug}
                onSaveSlug={handleSaveSlug}
                saveStatus={saveStatus}
                saveError={saveError}
                onRetrySave={() => { void flushSave(); }}
                onDone={handleDone}
              />
            </div>
          </div>
          <div className={`md:col-span-2 lg:col-span-1 h-full min-h-0 flex items-center justify-center ${viewMode !== 'preview' && 'hidden md:flex'}`}>
            <div className="w-full h-full p-3 md:p-0">
              <PhonePreview
                templateId={templateId}
                data={invitationData}
                invitationId={id}
                slug={savedSlug || undefined}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
