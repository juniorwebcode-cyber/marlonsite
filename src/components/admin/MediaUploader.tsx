import React, { useRef, useState } from 'react';
import { Loader2, Upload } from 'lucide-react';
import { uploadMediaFile } from '../../services/dataService.ts';

export function MediaUploader({
  label,
  accept = 'image/jpeg,image/png,image/webp,image/avif',
  onUploaded,
}: {
  label: string;
  accept?: string;
  onUploaded: (url: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');

    if (file.size > 10 * 1024 * 1024) {
      setError('Arquivo excede o limite de 10 MB.');
      return;
    }

    setUploading(true);
    setProgress(35);
    try {
      const timer = setInterval(() => {
        setProgress((p) => (p < 85 ? p + 10 : p));
      }, 150);
      const res = await uploadMediaFile(file);
      clearInterval(timer);
      setProgress(100);
      onUploaded(res.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao enviar mídia.');
    } finally {
      setUploading(false);
      setTimeout(() => setProgress(0), 600);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-1.5">
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="inline-flex items-center gap-2 px-3.5 py-2 border border-stone-300 bg-white hover:border-[#14171C] text-xs font-semibold text-[#14171C] transition-colors disabled:opacity-50"
      >
        {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
        {uploading ? `Enviando (${progress}%)` : label}
      </button>
      {progress > 0 && (
        <div className="w-full h-1 bg-stone-200 overflow-hidden">
          <div
            className="h-full bg-[#B48A4E] transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
