"use client";

import { useRef } from "react";
import Image from "next/image";
import { ImagePlus, Upload, X } from "lucide-react";

interface Props {
  preview: string | null;
  onChange: (file?: File) => void;
  onRemove: () => void;
}

export function BookImageUpload({ preview, onChange, onRemove }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleRemove = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (inputRef.current) {
      inputRef.current.value = "";
    }

    onRemove();
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    onChange(file);
  };

  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-base font-semibold">Фото книги</h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Додайте обкладинку книги у форматі PNG, JPG або WEBP
        </p>
      </div>

      <label className="group relative flex min-h-[260px] cursor-pointer items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed border-neutral-200 p-6 transition hover:border-neutral-400 hover:bg-black">
        <input
          ref={inputRef}
          hidden
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleChange}
        />

        {preview ? (
          <div className="relative">
            <Image
              src={preview}
              alt="Попередній перегляд обкладинки"
              width={180}
              height={260}
              className="rounded-2xl object-cover shadow-lg"
            />

            <button
              type="button"
              onClick={handleRemove}
              className="absolute -right-3 -top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black text-white shadow-md transition hover:scale-105 hover:bg-neutral-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm">
              <ImagePlus className="h-7 w-7 text-neutral-500" />
            </div>

            <p className="font-medium">Натисніть або перетягніть фото</p>

            <p className="mt-1 text-sm text-muted-foreground">
              PNG, JPG або WEBP
            </p>

            <div className="mt-5 flex items-center gap-2 text-xs text-muted-foreground">
              <Upload className="h-3.5 w-3.5" />

              <span>Максимальний розмір — 5 MB</span>
            </div>
          </div>
        )}
      </label>
    </section>
  );
}
