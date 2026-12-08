"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Check, Copy, Loader2, MessageCircle, X } from "lucide-react";
import { finalizeSlug, getSlugProblem, sanitizeSlug } from "@/lib/slug";

type Availability =
  | { state: "idle" }
  | { state: "checking" }
  | { state: "available" }
  | { state: "unavailable"; message: string };

type SlugEditorProps = {
  invitationId: string;
  savedSlug: string;
  onSave: (slug: string) => Promise<string | null>;
};

const subscribeToNothing = () => () => {};
const getOrigin = () => window.location.origin;
const getServerOrigin = () => "https://tap2invite.com";

const PROBLEM_MESSAGES = {
  "too-short": "Usa al menos 3 caracteres.",
  reserved: "Este enlace está reservado. Elige otro.",
  taken: "Este enlace ya está en uso.",
} as const;

export default function SlugEditor({ invitationId, savedSlug, onSave }: SlugEditorProps) {
  const origin = useSyncExternalStore(subscribeToNothing, getOrigin, getServerOrigin);
  const host = origin.replace(/^https?:\/\//, "");
  const [draft, setDraft] = useState(savedSlug);
  const [availability, setAvailability] = useState<Availability>({ state: "idle" });
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [copied, setCopied] = useState(false);

  const finalSlug = finalizeSlug(draft);
  const isDirty = finalSlug !== savedSlug;

  useEffect(() => {
    if (!isDirty) return;
    const problem = getSlugProblem(finalSlug);
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      if (problem) {
        setAvailability({ state: "unavailable", message: PROBLEM_MESSAGES[problem] });
        return;
      }
      setAvailability({ state: "checking" });
      try {
        const res = await fetch(
          `/api/invitations/${invitationId}/slug-availability?slug=${encodeURIComponent(finalSlug)}`,
          { signal: controller.signal },
        );
        const body = await res.json();
        if (!res.ok) throw new Error(body.error);
        setAvailability(
          body.available
            ? { state: "available" }
            : { state: "unavailable", message: PROBLEM_MESSAGES[body.reason as keyof typeof PROBLEM_MESSAGES] ?? "No disponible." },
        );
      } catch (e) {
        if (!controller.signal.aborted) setAvailability({ state: "idle" });
        void e;
      }
    }, 400);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [finalSlug, isDirty, invitationId]);

  const publicUrl = `${origin}/${savedSlug}`;

  const handleSave = async () => {
    setIsSaving(true);
    setSaveError("");
    const error = await onSave(finalSlug);
    setIsSaving(false);
    if (error) {
      setSaveError(error);
    } else {
      setDraft(finalSlug);
      setAvailability({ state: "idle" });
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`¡Estás invitado! Abre tu invitación aquí: ${publicUrl}`)}`;

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div>
        <label htmlFor="slug-input" className="mb-1 block text-sm font-medium text-gray-700">
          Enlace de tu invitación
        </label>
        <div className="flex items-stretch overflow-hidden rounded-lg border border-gray-300 bg-white shadow-sm focus-within:ring-2 focus-within:ring-indigo-500">
          <span className="flex items-center border-r border-gray-200 bg-gray-50 px-3 text-sm text-gray-500">{host}/</span>
          <input
            id="slug-input"
            type="text"
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={draft}
            onChange={(e) => {
              setDraft(sanitizeSlug(e.target.value));
              setSaveError("");
            }}
            placeholder="la-boda-de-ana-y-juan"
            className="min-w-0 flex-1 px-3 py-2.5 text-slate-900 focus:outline-none"
          />
        </div>

        <div className="mt-2 min-h-5 text-xs" aria-live="polite">
          {isDirty && availability.state === "checking" && (
            <span className="inline-flex items-center gap-1 text-gray-500">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Verificando…
            </span>
          )}
          {isDirty && availability.state === "available" && (
            <span className="inline-flex items-center gap-1 text-emerald-600">
              <Check className="h-3.5 w-3.5" /> ¡Disponible!
            </span>
          )}
          {isDirty && availability.state === "unavailable" && (
            <span className="inline-flex items-center gap-1 text-red-600">
              <X className="h-3.5 w-3.5" /> {availability.message}
            </span>
          )}
          {!isDirty && <span className="text-gray-500">Solo letras minúsculas, números y guiones.</span>}
          {saveError && <p className="mt-1 text-red-600">{saveError}</p>}
        </div>

        {isDirty && (
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving || availability.state !== "available"}
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-indigo-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              Guardar enlace
            </button>
            <button
              type="button"
              onClick={() => {
                setDraft(savedSlug);
                setAvailability({ state: "idle" });
                setSaveError("");
              }}
              className="min-h-10 rounded-full px-4 text-sm font-medium text-gray-600 hover:bg-gray-100"
            >
              Cancelar
            </button>
          </div>
        )}
      </div>

      {savedSlug && (
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">Compartir</p>
          <p className="mb-3 break-all text-sm text-gray-800">{publicUrl}</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-700 hover:bg-gray-100"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              {copied ? "¡Copiado!" : "Copiar enlace"}
            </button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#25D366] px-4 text-sm font-semibold text-white hover:opacity-90"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
