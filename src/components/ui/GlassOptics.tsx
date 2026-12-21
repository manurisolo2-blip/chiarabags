import { useEffect, useState } from 'react';

// One small displacement texture for all pill edges. An RGB value of 128
// leaves the centre untouched. At the rim, sample further into the lens.
function lensMap(width: number) {
  const height = 64;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const image = ctx.createImageData(width, height);
  const radius = height / 2;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = x + 0.5 - Math.max(radius, Math.min(width - radius, x + 0.5));
      const dy = y + 0.5 - radius;
      const distance = Math.hypot(dx, dy);
      const edge = Math.min(1, Math.max(0, (distance - radius + 10) / 10));
      const amount = 125 * edge ** 2 / distance;
      const offset = 4 * (y * width + x);
      image.data[offset] = 128 - dx * amount;
      image.data[offset + 1] = 128 - dy * amount;
      image.data[offset + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

export function GlassOptics() {
  const [maps, setMaps] = useState<string[]>([]);
  useEffect(() => {
    if (!CSS.supports('backdrop-filter', 'url(#glass) blur(1px)')) return;
    const id = requestAnimationFrame(() => setMaps([lensMap(64), lensMap(240), lensMap(920)]));
    return () => cancelAnimationFrame(id);
  }, []);

  if (!maps.length || maps.some(map => !map)) return null;
  return (
    <svg aria-hidden="true" width="0" height="0" className="glass-optics fixed pointer-events-none">
      <defs>
        {['round', 'pill', 'nav'].map((shape, index) => (
          <filter key={shape} id={`ch-${shape}`} x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feImage href={maps[index]} width="100%" height="100%" preserveAspectRatio="none" result="edge" />
            <feDisplacementMap in="SourceGraphic" in2="edge" xChannelSelector="R" yChannelSelector="G" scale="19" />
          </filter>
        ))}
      </defs>
    </svg>
  );
}
