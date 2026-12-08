// src/components/editor/shared/ImageUploader.tsx
"use client";

import { useRef, useState } from 'react';
import { ImagePlus, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase-client';
import { optimizeImage } from '@/lib/image-optimize';

type UploadPhase = 'idle' | 'optimizing' | 'uploading';

export default function ImageUploader({ onImageUploaded }: { onImageUploaded: (url: string) => void }) {
  const [phase, setPhase] = useState<UploadPhase>('idle');
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  const uploadFile = async (original: File) => {
    if (!original.type.startsWith('image/')) {
      setError('Elige un archivo de imagen (JPG, PNG, WEBP o HEIC).');
      return;
    }
    setError('');

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setError('Debes iniciar sesión para subir fotos.');
      return;
    }

    setPhase('optimizing');
    const file = await optimizeImage(original);

    setPhase('uploading');
    const fileExt = file.name.split('.').pop() || 'jpg';
    const filePath = `${user.id}/${crypto.randomUUID()}.${fileExt}`;
    const { error: uploadError } = await supabase.storage
      .from('invitation-images')
      .upload(filePath, file, { contentType: file.type, cacheControl: '31536000' });

    if (uploadError) {
      console.error(uploadError);
      setError('No se pudo subir la foto. Revisa tu conexión e intenta de nuevo.');
    } else {
      const { data: { publicUrl } } = supabase.storage.from('invitation-images').getPublicUrl(filePath);
      onImageUploaded(publicUrl);
    }
    setPhase('idle');
  };

  const busy = phase !== 'idle';

  return (
    <div>
      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file && !busy) void uploadFile(file);
        }}
        className={`flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-10 text-center transition ${
          isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 bg-gray-50 hover:border-gray-400'
        } disabled:cursor-wait`}
      >
        {busy ? (
          <>
            <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
            <span className="text-sm font-medium text-gray-700">
              {phase === 'optimizing' ? 'Optimizando foto…' : 'Subiendo…'}
            </span>
          </>
        ) : (
          <>
            <ImagePlus className="h-8 w-8 text-gray-400" />
            <span className="text-sm font-semibold text-gray-700">Elige una foto o arrástrala aquí</span>
            <span className="text-xs text-gray-500">La optimizamos automáticamente para que cargue rápido en celulares.</span>
          </>
        )}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) void uploadFile(file);
        }}
      />
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
