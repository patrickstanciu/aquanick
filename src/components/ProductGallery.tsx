'use client';

import Image from 'next/image';
import { useState } from 'react';

import { Icon } from './icons';

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [i, setI] = useState(0);
  if (!images.length)
    return (
      <div className="pg-main ph">
        <Icon name="fish" />
      </div>
    );
  return (
    <div className="pg">
      <div className="pg-main">
        <Image src={images[i]} alt={name} fill sizes="(max-width: 920px) 100vw, 560px" priority />
      </div>
      {images.length > 1 && (
        <div className="pg-thumbs">
          {images.map((src, j) => (
            <button
              key={src}
              type="button"
              className={j === i ? 'on' : undefined}
              onClick={() => setI(j)}
              aria-label={`Poza ${j + 1}`}
            >
              <Image src={src} alt="" width={80} height={80} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
