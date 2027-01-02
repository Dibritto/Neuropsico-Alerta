import React, { useRef, useState } from 'react';
import { UploadCloud, X, Link as LinkIcon, RefreshCw } from 'lucide-react';

interface SiteImageUploaderProps {
  label: string;
  helperText?: string;
  value: string;
  onChange: (nextValue: string) => void;
  defaultFallback?: string;
  aspectClass?: string;
}

async function compressImageFile(file: File, maxDimension = 1400, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Falha ao ler o arquivo de imagem.'));
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => reject(new Error('Arquivo de imagem inválido ou não suportado.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          const ratio = Math.min(maxDimension / width, maxDimension / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        try {
          const webp = canvas.toDataURL('image/webp', quality);
          if (webp.startsWith('data:image/webp')) {
            resolve(webp);
            return;
          }
        } catch {
          // Fallback to JPEG below
        }
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export default function SiteImageUploader({
  label,
  helperText,
  value,
  onChange,
  defaultFallback,
  aspectClass = 'h-48',
}: SiteImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file?: File | null) => {
    if (!file) return;
    setError(null);
    if (!/^image\/(jpeg|jpg|png|webp|gif)$/i.test(file.type)) {
      setError('Use uma imagem JPG, PNG, WebP ou GIF.');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setError('Imagem muito grande. Envie um arquivo de até 12 MB.');
      return;
    }
    setProcessing(true);
    try {
      const compressed = await compressImageFile(file);
      onChange(compressed);
    } catch (e: any) {
      setError(e?.message || 'Não foi possível processar a imagem.');
    } finally {
      setProcessing(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          {label}
        </label>
        <div className="flex items-center gap-2">
          {defaultFallback && value !== defaultFallback && (
            <button
              type="button"
              onClick={() => onChange(defaultFallback)}
              className="text-[11px] font-medium text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              Restaurar original
            </button>
          )}
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="text-[11px] font-medium text-slate-400 hover:text-rose-400 inline-flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3 h-3" />
              Limpar
            </button>
          )}
        </div>
      </div>

      {helperText && <p className="text-xs text-slate-400">{helperText}</p>}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        onClick={() => inputRef.current?.click()}
        className={`relative rounded-2xl border-2 border-dashed overflow-hidden cursor-pointer transition-all ${aspectClass} ${
          dragging
            ? 'border-cyan-400 bg-cyan-500/10'
            : 'border-slate-700 bg-slate-900/70 hover:border-slate-500'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />

        {value ? (
          <>
            <img
              src={value}
              alt={label}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-slate-950/50 opacity-0 hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 text-white p-4 text-center">
              <UploadCloud className="w-7 h-7 text-cyan-300" />
              <span className="text-sm font-semibold">
                {processing ? 'Otimizando imagem...' : 'Clique ou arraste para trocar'}
              </span>
              <span className="text-xs text-slate-200">JPG, PNG, WebP ou GIF</span>
            </div>
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-6 text-center text-slate-400">
            <UploadCloud className="w-8 h-8 text-slate-500" />
            <p className="text-sm font-medium text-slate-300">
              {processing ? 'Otimizando imagem...' : 'Clique ou arraste uma imagem aqui'}
            </p>
            <p className="text-xs text-slate-500">JPG, PNG, WebP ou GIF (comprimida automaticamente)</p>
          </div>
        )}
      </div>

      <div className="relative">
        <LinkIcon className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={value.startsWith('data:image/') ? '' : value}
          onChange={(e) => {
            setError(null);
            onChange(e.target.value);
          }}
          placeholder={
            value.startsWith('data:image/')
              ? 'Imagem enviada e otimizada (cole uma URL aqui para substituir)'
              : 'Ou cole uma URL de imagem (https://...)'
          }
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700/80 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
        />
      </div>

      {error && <p className="text-xs text-rose-400 font-medium">{error}</p>}
    </div>
  );
}
