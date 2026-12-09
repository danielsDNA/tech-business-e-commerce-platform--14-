"use client";

import { useState } from "react";
import { ImageField } from "@/components/admin/fields";

type GalleryImage = { id: string; url: string; caption: string };

export function GalleryEditor({ initialImages }: { initialImages: { url: string; caption: string }[] }) {
  const [images, setImages] = useState<GalleryImage[]>(() => initialImages.map((image, index) => ({
    id: `existing-${index}`,
    url: image.url,
    caption: image.caption,
  })));

  function update(id: string, updates: Partial<GalleryImage>) {
    setImages((current) => current.map((image) => image.id === id ? { ...image, ...updates } : image));
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    setImages((current) => {
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  return (
    <div className="space-y-4">
      <input type="hidden" name="images" value={JSON.stringify(images.map(({ url, caption }) => ({ url, caption })))} />
      {images.map((image, index) => (
        <article key={image.id} className="grid gap-3 rounded-xl border border-line bg-surface-2/40 p-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
          <ImageField
            key={`gallery-${image.id}-${image.url}`}
            name={`galleryImage-${image.id}`}
            label={`Photo ${index + 1}`}
            defaultValue={image.url}
            onValueChange={(url) => update(image.id, { url })}
          />
          <label>
            <span className="label">Caption (optional)</span>
            <input value={image.caption} maxLength={300} onChange={(event) => update(image.id, { caption: event.target.value })} className="input" placeholder="Describe this photo or leave blank" />
          </label>
          <div className="flex items-end gap-1">
            <button type="button" disabled={index === 0} onClick={() => move(index, -1)} className="btn btn-ghost btn-sm" aria-label="Move photo up">↑</button>
            <button type="button" disabled={index === images.length - 1} onClick={() => move(index, 1)} className="btn btn-ghost btn-sm" aria-label="Move photo down">↓</button>
            <button type="button" onClick={() => setImages((current) => current.filter((entry) => entry.id !== image.id))} className="btn btn-ghost btn-sm text-danger">Remove</button>
          </div>
        </article>
      ))}
      <button
        type="button"
        onClick={() => setImages((current) => [...current, { id: crypto.randomUUID(), url: "", caption: "" }])}
        className="btn btn-outline btn-sm"
      >
        Add photo
      </button>
      <p className="text-[10px] text-muted">Upload images through each photo field. Captions are optional; use the arrows to arrange the public gallery.</p>
    </div>
  );
}
