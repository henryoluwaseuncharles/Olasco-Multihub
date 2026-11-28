"use client";

import { useState } from "react";

export function ProductGallery({
  name,
  images,
  emoji,
}: {
  name: string;
  images: string[];
  emoji: string;
}) {
  const photos = images.filter((src) => Boolean(src));
  const [active, setActive] = useState(0);
  const activeIndex = Math.min(active, Math.max(photos.length - 1, 0));

  return (
    <div className="product-gallery">
      <div className="product-gallery-main">
        {photos.length ? (
          <img
            src={photos[activeIndex]}
            alt={`${name} photo ${activeIndex + 1}`}
          />
        ) : (
          <span className="product-gallery-emoji" aria-hidden="true">
            {emoji || "📦"}
          </span>
        )}
      </div>
      {photos.length > 1 ? (
        <div className="product-gallery-thumbs" aria-label={`${name} photos`}>
          {photos.map((src, index) => (
            <button
              type="button"
              key={`${index}-${src.slice(-12)}`}
              className={`product-gallery-thumb ${index === activeIndex ? "is-active" : ""}`}
              onClick={() => setActive(index)}
              aria-label={`View photo ${index + 1} of ${photos.length}`}
              aria-pressed={index === activeIndex}
            >
              <img src={src} alt="" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
