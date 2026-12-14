"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils/cn";
import type { ProductImage } from "@/types/database";

interface ProductGalleryProps {
  productName: string;
  images: ProductImage[];
}

export function ProductGallery({ productName, images }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const activeImage = images[selectedIndex] ?? images[0] ?? null;

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-[3/4] w-full overflow-hidden border border-[#2A2A2A] bg-white">
        {activeImage ? (
          <Image
            src={activeImage.image_url}
            alt={activeImage.alt_text || productName}
            fill
            preload
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#F5F5F5] text-center p-6">
            <span className="font-display text-5xl tracking-[0.12em] text-[#080808]/20">
              BELOKIRI®
            </span>
            <span className="mt-2 font-heading text-xs uppercase tracking-[0.2em] text-[#737373]">
              NO PRODUCT IMAGE UPLOADED
            </span>
          </div>
        )}
      </div>

      {images.length > 1 ? (
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
          {images.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              aria-label={`View image ${idx + 1} of ${productName}`}
              aria-pressed={idx === selectedIndex}
              className={cn(
                "relative aspect-square overflow-hidden border bg-white cursor-pointer",
                idx === selectedIndex
                  ? "border-[#C92828] ring-2 ring-[#C92828]"
                  : "border-[#2A2A2A] opacity-75 hover:opacity-100"
              )}
            >
              <Image
                src={img.image_url}
                alt={img.alt_text || `${productName} view ${idx + 1}`}
                fill
                sizes="120px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
