import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Image } from "@/components/ui/image";

export default function BlogCarousel({ images = [], alt = "" }) {
  const [idx, setIdx] = useState(0);
  if (!images.length) return null;
  const count = images.length;
  const go = (d) => setIdx((i) => (i + d + count) % count);

  return (
    <div className="relative rounded-[1.5rem] overflow-hidden mb-10 aspect-[16/9] bg-secondary">
      <Image src={images[idx]} alt={`${alt} — image ${idx + 1}`} fittingType="fill" className="w-full h-full object-cover" />
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous image"
            className="absolute left-3 top-1/2 -translate-y-1/2 grid place-items-center w-10 h-10 rounded-full bg-background/70 backdrop-blur hover:bg-background transition-colors shadow"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next image"
            className="absolute right-3 top-1/2 -translate-y-1/2 grid place-items-center w-10 h-10 rounded-full bg-background/70 backdrop-blur hover:bg-background transition-colors shadow"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
            {images.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setIdx(i)}
                aria-label={`Go to image ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${i === idx ? "w-6 bg-background" : "w-1.5 bg-background/50"}`}
              />
            ))}
          </div>
          <span className="absolute top-3 right-3 text-xs font-600 px-2.5 py-1 rounded-full bg-background/70 backdrop-blur text-foreground">
            {idx + 1} / {count}
          </span>
        </>
      )}
    </div>
  );
}