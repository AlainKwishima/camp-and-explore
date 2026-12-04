"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { ImagePlus, Star, Trash2, Upload } from "lucide-react";

interface TourImageManagerProps {
  images: string[];
  onChange: (images: string[]) => void;
}

async function compressImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1440 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This image could not be processed.");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.78);
}

export function TourImageManager({ images, onChange }: TourImageManagerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const uploadFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setError("");
    setIsProcessing(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) {
          throw new Error(`${file.name} is not an image file.`);
        }
        if (file.size > 12 * 1024 * 1024) {
          throw new Error(`${file.name} is larger than 12 MB.`);
        }
        uploaded.push(await compressImage(file));
      }
      onChange([...images, ...uploaded]);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "The selected image could not be uploaded.");
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const addImageUrl = () => {
    const value = imageUrl.trim();
    if (!value) return;
    if (!value.startsWith("/") && !/^https?:\/\//i.test(value) && !value.startsWith("data:image/")) {
      setError("Enter a website image URL or a path such as /images/activity.jpg.");
      return;
    }
    onChange([...images, value]);
    setImageUrl("");
    setError("");
  };

  const makeCover = (index: number) => {
    if (index === 0) return;
    onChange([images[index], ...images.filter((_, imageIndex) => imageIndex !== index)]);
  };

  const removeImage = (index: number) => onChange(images.filter((_, imageIndex) => imageIndex !== index));

  return (
    <section className="space-y-4" aria-labelledby="experience-images-title">
      <div>
        <h3 id="experience-images-title" className="text-sm font-semibold text-neutral-900">Experience images</h3>
        <p className="mt-1 text-xs leading-5 text-neutral-500">
          Upload photos or add image links. The first image is used as the cover.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          aria-label="Upload experience images"
          onChange={(event) => void uploadFiles(event.target.files)}
        />
        <button
          type="button"
          disabled={isProcessing}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:cursor-wait disabled:opacity-60"
        >
          <Upload className="h-4 w-4" aria-hidden="true" />
          {isProcessing ? "Preparing images…" : "Upload images"}
        </button>
        <div className="flex min-w-0 flex-1 gap-2">
          <label className="sr-only" htmlFor="experience-image-url">Image URL or path</label>
          <input
            id="experience-image-url"
            type="text"
            value={imageUrl}
            onChange={(event) => setImageUrl(event.target.value)}
            onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addImageUrl();
              }
            }}
            placeholder="Paste an image URL or /image-path.jpg"
            className="min-h-11 min-w-0 flex-1 rounded-lg border border-neutral-300 px-3 text-sm outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/15"
          />
          <button
            type="button"
            onClick={() => addImageUrl()}
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg bg-neutral-900 px-3 text-sm font-medium text-white hover:bg-neutral-800"
          >
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            Add
          </button>
        </div>
      </div>

      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

      {images.length ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {images.map((image, index) => (
            <li key={`${image.slice(0, 80)}-${index}`} className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
              <div className="relative aspect-[4/3] bg-neutral-100">
                {/* Local uploads are compact data URLs; ordinary URLs remain public image paths. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image} alt={`Experience photo ${index + 1}`} className="h-full w-full object-cover" />
                {index === 0 && (
                  <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-md bg-white/95 px-2 py-1 text-[11px] font-semibold text-neutral-800 shadow-sm">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-500" aria-hidden="true" />
                    Cover
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between gap-2 p-2">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => makeCover(index)}
                  className="min-h-9 rounded-md px-2 text-xs font-medium text-neutral-700 hover:bg-neutral-100 disabled:cursor-default disabled:text-neutral-400"
                >
                  {index === 0 ? "Cover image" : "Set as cover"}
                </button>
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  aria-label={`Remove image ${index + 1}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md text-neutral-500 hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-lg border border-dashed border-neutral-300 bg-neutral-50 px-4 py-8 text-center">
          <ImagePlus className="mx-auto h-6 w-6 text-neutral-400" aria-hidden="true" />
          <p className="mt-2 text-sm font-medium text-neutral-700">No activity photos added</p>
          <p className="mt-1 text-xs text-neutral-500">Upload image files or add a URL above.</p>
        </div>
      )}
    </section>
  );
}
