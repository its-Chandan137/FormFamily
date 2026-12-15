'use client';

import { useRef, useState } from 'react';
import { Link2, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface ImageInputFieldProps {
  label: string;
  value: string;
  placeholder?: string;
  disabled?: boolean;
  onChange: (val: string) => void;
}

const MAX_DATA_URL_BYTES = 900_000;

export function readFileAsImageUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Empty image file'));
        return;
      }
      // Keep SVGs or reasonably sized images as-is; downscale huge photos so localStorage stays fast
      if (
        file.type === 'image/svg+xml' ||
        result.length <= MAX_DATA_URL_BYTES
      ) {
        resolve(result);
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(result);
      img.onload = () => {
        const maxDim = 1400;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export function ImageInputField({
  label,
  value,
  placeholder = 'https://... or upload an image',
  disabled,
  onChange,
}: ImageInputFieldProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);

  const isDataUrl = value.startsWith('data:');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await readFileAsImageUrl(file);
      setPreviewFailed(false);
      onChange(dataUrl);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-[#17213D]">{label}</Label>
      <div className="flex items-center gap-1.5">
        <div className="relative min-w-0 flex-1">
          <Link2
            className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-[#75809A]"
            aria-hidden
          />
          <Input
            className="h-9 border-[#E5E9F2] pr-7 pl-8 text-xs"
            value={isDataUrl ? '' : value}
            placeholder={isDataUrl ? 'Uploaded image (data URL)' : placeholder}
            disabled={disabled || uploading}
            onChange={(e) => {
              setPreviewFailed(false);
              onChange(e.target.value);
            }}
          />
          {value && !disabled ? (
            <button
              type="button"
              onClick={() => {
                setPreviewFailed(false);
                onChange('');
              }}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-0.5 text-[#75809A] hover:bg-slate-100 hover:text-[#17213D]"
              aria-label={`Clear ${label}`}
              title="Clear image"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          disabled={disabled || uploading}
          onChange={handleFileChange}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-9 shrink-0 gap-1.5 border-[#E5E9F2] px-2.5 text-xs"
          disabled={disabled || uploading}
          onClick={() => fileRef.current?.click()}
          title="Upload image from your computer"
        >
          <Upload className="size-3.5" aria-hidden />
          {uploading ? 'Loading…' : 'Upload'}
        </Button>
      </div>
      {value && !previewFailed ? (
        <div className="flex items-center gap-2 rounded-lg border border-[#E5E9F2] bg-[#FBFCFE] p-1.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt={label}
            className="h-9 w-12 rounded object-cover"
            onError={() => setPreviewFailed(true)}
          />
          <span className="min-w-0 flex-1 truncate text-[11px] text-[#75809A]">
            {isDataUrl ? 'Uploaded image ready' : value}
          </span>
        </div>
      ) : null}
    </div>
  );
}
