"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import QRCode from "qrcode";
import { Smartphone, X } from "lucide-react";
import { EditorData } from "@/lib/custom_types";

export const PREVIEW_READY_MESSAGE = "t2i-preview-ready";
export const PREVIEW_DATA_MESSAGE = "t2i-preview-data";

export type PreviewPayload = {
  templateId: string;
  data: EditorData;
  invitationId?: string;
};

// iPhone 13/14/15 viewport, the most common size among guests.
const SCREEN_WIDTH = 390;
const SCREEN_HEIGHT = 844;
const BEZEL = 12;
const FRAME_WIDTH = SCREEN_WIDTH + BEZEL * 2;
const FRAME_HEIGHT = SCREEN_HEIGHT + BEZEL * 2;

const subscribeToNothing = () => () => {};
const getOrigin = () => window.location.origin;
const getServerOrigin = () => "";

type PhonePreviewProps = PreviewPayload & {
  slug?: string;
};

export default function PhonePreview({ templateId, data, invitationId, slug }: PhonePreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isFrameReady, setIsFrameReady] = useState(false);
  const [scale, setScale] = useState(1);
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");

  const postData = useCallback(() => {
    iframeRef.current?.contentWindow?.postMessage(
      { type: PREVIEW_DATA_MESSAGE, payload: { templateId, data, invitationId } },
      window.location.origin,
    );
  }, [templateId, data, invitationId]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.source !== iframeRef.current?.contentWindow) return;
      if (event.data?.type === PREVIEW_READY_MESSAGE) setIsFrameReady(true);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    if (isFrameReady) postData();
  }, [isFrameReady, postData]);

  // Scale the full-size phone down to whatever space the editor layout gives it
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const reservedForToolbar = 56;
      setScale(Math.min(1, width / FRAME_WIDTH, (height - reservedForToolbar) / FRAME_HEIGHT));
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const origin = useSyncExternalStore(subscribeToNothing, getOrigin, getServerOrigin);
  const publicUrl = slug && origin ? `${origin}/${slug}` : "";

  useEffect(() => {
    if (!isQrOpen || !publicUrl) return;
    QRCode.toDataURL(publicUrl, { width: 320, margin: 1 }).then(setQrDataUrl).catch(() => setQrDataUrl(""));
  }, [isQrOpen, publicUrl]);

  return (
    <div ref={containerRef} className="flex h-full w-full flex-col items-center justify-center gap-3">
      <div style={{ width: FRAME_WIDTH * scale, height: FRAME_HEIGHT * scale }} className="shrink-0">
        <div
          className="origin-top-left rounded-[52px] bg-neutral-900 shadow-2xl ring-1 ring-neutral-700"
          style={{ width: FRAME_WIDTH, height: FRAME_HEIGHT, padding: BEZEL, transform: `scale(${scale})` }}
        >
          <iframe
            ref={iframeRef}
            src="/viewer/preview"
            title="Vista previa en teléfono"
            className="h-full w-full rounded-[40px] bg-white"
            style={{ width: SCREEN_WIDTH, height: SCREEN_HEIGHT }}
          />
        </div>
      </div>

      <div className="relative flex shrink-0 items-center gap-2 text-xs text-gray-500">
        <span>Así lo verán tus invitados en su teléfono</span>
        {publicUrl && (
          <button
            type="button"
            onClick={() => setIsQrOpen((open) => !open)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-gray-300 bg-white px-3 py-1.5 font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50"
          >
            <Smartphone className="h-4 w-4" />
            Ver en mi teléfono
          </button>
        )}

        {isQrOpen && publicUrl && (
          <div className="absolute bottom-full right-0 z-30 mb-2 w-64 rounded-2xl border border-gray-200 bg-white p-4 text-center shadow-xl">
            <button
              type="button"
              onClick={() => setIsQrOpen(false)}
              className="absolute right-2 top-2 rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              aria-label="Cerrar"
            >
              <X className="h-4 w-4" />
            </button>
            <p className="mb-3 text-sm font-semibold text-gray-800">Escanea con tu cámara</p>
            {qrDataUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qrDataUrl} alt={`Código QR para ${publicUrl}`} className="mx-auto h-48 w-48" />
            ) : (
              <div className="mx-auto h-48 w-48 animate-pulse rounded-lg bg-gray-100" />
            )}
            <p className="mt-3 break-all text-xs text-gray-500">{publicUrl}</p>
            <p className="mt-2 text-xs text-gray-400">
              Guarda tus cambios primero. Si aún no está publicada, inicia sesión en tu teléfono para verla.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
