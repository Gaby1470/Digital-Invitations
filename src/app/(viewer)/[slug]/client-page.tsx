'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import TemplateRenderer from '@/components/TemplateRenderer';
import { templateConfig } from '@/lib/templateConfig';
import { APP_URL } from '@/lib/seo';
import { EditorData } from '@/lib/custom_types';
import Modal from '@/components/editor/shared/Modal';
import { CheckCircle, Loader, Send } from 'lucide-react';
import FloatingRsvpButton from '@/components/rsvp/shared/FloatingRsvpButton';
import RsvpSuccessActions from '@/components/rsvp/shared/RsvpSuccessActions';

interface Invitation {
  id: string;
  user_id: string;
  created_at: string;
  template: string;
  data: EditorData;
  is_published: boolean;
  is_expired: boolean;
  slug: string | null;
}

type RsvpSubmission = {
    attending_count: number;
    guest_names?: string[];
    notes?: string;
}

type RsvpResponse = {
    id: string;
    guest_party_id: string;
    attending_count: number;
    guest_names: string[];
    notes: string | null;
    submitted_at: string;
}

async function submitGeneralRsvp(submission: RsvpSubmission & { invitationId: string }): Promise<RsvpResponse> {
    const res = await fetch(`/api/general-rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submission),
    });
    if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to submit RSVP.');
    }
    return res.json();
}

function GeneralRsvpForm({ invitationId, onClose, accentColor, data, shareUrl }: { invitationId: string, onClose: () => void, accentColor: string, data: EditorData, shareUrl: string }) {
    const queryClient = useQueryClient();
    const [willAttend, setWillAttend] = useState<boolean | null>(null);
    const [guestName, setGuestName] = useState('');
    const [notes, setNotes] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);

    const rsvpMutation = useMutation({
        mutationFn: (submission: RsvpSubmission & { invitationId: string }) => submitGeneralRsvp(submission),
        onSuccess: () => {
            setIsSubmitted(true);
            queryClient.invalidateQueries({ queryKey: ['guestParties', invitationId] });
        },
        onError: (err: Error) => {
            toast.error(err.message);
        }
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const attending_count = willAttend ? 1 : 0;
        const guest_names = willAttend && guestName ? [guestName] : [];
        rsvpMutation.mutate({ invitationId, attending_count, guest_names, notes });
    };

    if (isSubmitted) {
        return (
            <div className="text-center px-2 py-6">
                <CheckCircle className="mx-auto mb-4" size={56} style={{ color: accentColor }} />
                <h2 className="text-2xl font-bold text-gray-800 mb-2">¡Respuesta recibida!</h2>
                <p className="text-gray-600">
                    {willAttend ? 'Gracias por confirmar. ¡Te esperamos!' : 'Gracias por avisarnos. ¡Te extrañaremos!'}
                </p>
                <RsvpSuccessActions data={data} accentColor={accentColor} attending={!!willAttend} shareUrl={shareUrl} />
                <button onClick={onClose} className="mt-4 inline-flex min-h-11 items-center justify-center px-6 text-sm font-semibold text-gray-500 rounded-full hover:bg-gray-100 transition-all">
                    Cerrar
                </button>
            </div>
        );
    }

    return (
        <div>
            <div className="text-center mb-6">
                <h1 className="text-2xl font-bold text-gray-900">¿Nos acompañas?</h1>
                <p className="text-base text-gray-600 mt-2">Por favor, déjanos saber si podrás asistir.</p>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="¿Asistirás?">
                    <button type="button" role="radio" aria-checked={willAttend === true} onClick={() => setWillAttend(true)} className={`min-h-14 px-3 py-3 rounded-xl font-semibold border-2 transition-all active:scale-95 ${willAttend === true ? 'text-white' : 'bg-gray-50 text-gray-700 border-gray-200'}`} style={willAttend === true ? { backgroundColor: accentColor, borderColor: accentColor } : undefined}>
                        ¡Sí, asistiré!
                    </button>
                    <button type="button" role="radio" aria-checked={willAttend === false} onClick={() => setWillAttend(false)} className={`min-h-14 px-3 py-3 rounded-xl font-semibold border-2 transition-all active:scale-95 ${willAttend === false ? 'bg-gray-800 text-white border-gray-800' : 'bg-gray-50 text-gray-700 border-gray-200'}`}>
                        No podré asistir
                    </button>
                </div>

                {willAttend && (
                    <div className="pt-4 border-t border-gray-200">
                        <label htmlFor="guest_name" className="block text-sm font-semibold text-gray-600 mb-1">Tu Nombre</label>
                        <input
                            id="guest_name"
                            type="text"
                            value={guestName}
                            onChange={(e) => setGuestName(e.target.value)}
                            placeholder="Nombre completo"
                            autoComplete="name"
                            required
                            className="w-full min-h-12 px-4 py-2 text-base bg-gray-50 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 transition"
                        />
                    </div>
                )}
                
                <div>
                    <label htmlFor="notes" className="block text-sm font-semibold text-gray-600 mb-2">Deja una nota (opcional)</label>
                    <textarea
                        id="notes"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        rows={3}
                        className="w-full px-4 py-2 text-base bg-gray-50 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 transition"
                        placeholder="Buenos deseos, alergias, etc."
                    ></textarea>
                </div>

                <button type="submit" disabled={rsvpMutation.isPending || willAttend === null} className="w-full min-h-14 flex items-center justify-center px-6 py-3 text-white rounded-full font-semibold disabled:opacity-50 transition-all text-lg shadow-md active:scale-95" style={{ backgroundColor: accentColor }}>
                    {rsvpMutation.isPending ? <><Loader className="animate-spin mr-2"/> Enviando...</> : <><Send className="mr-2"/> Enviar respuesta</>}
                </button>
            </form>
        </div>
    );
}

export default function InviteClientPage({ invitation }: { invitation: Invitation }) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.add('forced-light');
    document.body.classList.add('forced-light');
    return () => {
      document.documentElement.classList.remove('forced-light');
      document.body.classList.remove('forced-light');
    };
  }, []);

  const template = templateConfig[invitation.template];
  const primaryColor = invitation.data?.primaryColor ?? template?.defaultData?.primaryColor;
  const accentColor = typeof primaryColor === 'string' && primaryColor ? primaryColor : '#4f46e5';
  const shareUrl = `${APP_URL}/${invitation.slug ?? ''}`;

  if (!template) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
        <h1 className="text-4xl font-bold mb-4">Error</h1>
        <p className="text-gray-600">No se pudo cargar la invitación.</p>
      </div>
    );
  }

  return (
    <>
      <TemplateRenderer 
        templateId={invitation.template} 
        template={template} 
        data={invitation.data} 
        invitationId={invitation.id}
        onRsvpClick={() => setIsModalOpen(true)}
        envelope
      />
      <FloatingRsvpButton onClick={() => setIsModalOpen(true)} color={accentColor} hidden={isModalOpen} />
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title=" ">
        <GeneralRsvpForm invitationId={invitation.id} onClose={() => setIsModalOpen(false)} accentColor={accentColor} data={invitation.data} shareUrl={shareUrl} />
      </Modal>
    </>
  );
}
