"use client";

// Rendered inside the editor's phone-sized <iframe>, so media queries, vh units and
// fixed elements behave exactly as they do on a guest's phone.

import { useEffect, useState } from "react";
import TemplateRenderer from "@/components/TemplateRenderer";
import { templateConfig } from "@/lib/templateConfig";
import { EditorData } from "@/lib/custom_types";
import { PREVIEW_DATA_MESSAGE, PREVIEW_READY_MESSAGE, type PreviewPayload } from "@/components/editor/PhonePreview";

export default function PreviewFramePage() {
  const [payload, setPayload] = useState<PreviewPayload | null>(null);

  useEffect(() => {
    document.documentElement.classList.add("forced-light");
    document.body.classList.add("forced-light");

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === PREVIEW_DATA_MESSAGE) setPayload(event.data.payload as PreviewPayload);
    };
    window.addEventListener("message", onMessage);
    window.parent?.postMessage({ type: PREVIEW_READY_MESSAGE }, window.location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const template = payload ? templateConfig[payload.templateId] : null;
  if (!payload || !template) return null;

  return (
    <TemplateRenderer
      templateId={payload.templateId}
      template={template}
      data={payload.data as EditorData}
      invitationId={payload.invitationId}
    />
  );
}
