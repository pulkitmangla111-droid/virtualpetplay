'use client';

import { useCallback, useRef, useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { UploadCloud, X, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

const ALLOWED = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_MB = 8;

interface Props {
  value: string | null;
  onChange: (dataUrl: string | null) => void;
  label?: string;
}

export default function PetPhotoUpload({ value, onChange, label = 'Upload your pet photo' }: Props) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File) => {
      if (!ALLOWED.includes(file.type)) {
        toast.error('Please choose a JPG, PNG, or WEBP image.');
        return;
      }
      if (file.size > MAX_MB * 1024 * 1024) {
        toast.error(`Image is too large. Maximum ${MAX_MB}MB.`);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => onChange(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => toast.error('Could not read that file.');
      reader.readAsDataURL(file);
    },
    [onChange]
  );

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
          e.target.value = '';
        }}
      />
      {value ? (
        <div className="relative rounded-2xl overflow-hidden border bg-muted aspect-square max-w-sm mx-auto group">
          <Image src={value} alt="Pet photo preview" fill className="object-cover" unoptimized />
          <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button size="icon" variant="secondary" className="h-8 w-8" onClick={() => inputRef.current?.click()} aria-label="Replace photo">
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Button size="icon" variant="destructive" className="h-8 w-8" onClick={() => onChange(null)} aria-label="Remove photo">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const f = e.dataTransfer.files?.[0];
            if (f) handleFile(f);
          }}
          className={`w-full max-w-sm mx-auto flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-10 text-center transition-colors ${
            dragOver ? 'border-primary bg-accent' : 'border-border hover:border-primary/50 hover:bg-accent/50'
          }`}
        >
          <div className="w-14 h-14 rounded-2xl bg-accent flex items-center justify-center">
            <UploadCloud className="h-7 w-7 text-primary" />
          </div>
          <div>
            <p className="font-semibold">{label}</p>
            <p className="text-sm text-muted-foreground mt-1">Drag & drop or click to browse</p>
            <p className="text-xs text-muted-foreground mt-2">JPG, PNG, WEBP — up to {MAX_MB}MB</p>
          </div>
        </button>
      )}
    </div>
  );
}
