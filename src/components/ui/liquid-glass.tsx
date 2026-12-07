import * as React from 'react';
import { cn } from '@/lib/utils';

type LensMapOptions = {
  width: number;
  height: number;
  radiusNorm: number;
  edgeBand: number;
  power: number;
};

/**
 * Generates a canvas-backed PNG displacement map encoded in sRGB:
 * - Interior stays neutral (128, 128) for razor-sharp typography.
 * - Rim bevel ramps displacement magnitude smoothly along the outward surface
 *   normal so optical refraction bends strongest near the glass edges.
 */
export function buildLensDisplacementMap({
  width,
  height,
  radiusNorm,
  edgeBand,
  power,
}: LensMapOptions): string {
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(width, height);
  const data = img.data;
  const aspect = width / height;
  const r = Math.min(0.48, radiusNorm);
  const hx = Math.max(0, 0.5 * aspect - r);
  const hy = Math.max(0, 0.5 - r);

  for (let pyIdx = 0; pyIdx < height; pyIdx++) {
    const v = (pyIdx + 0.5) / height;
    const py = v - 0.5;
    const ay = Math.abs(py);
    const sy = py >= 0 ? 1 : -1;

    for (let pxIdx = 0; pxIdx < width; pxIdx++) {
      const u = (pxIdx + 0.5) / width;
      const px = (u - 0.5) * aspect;
      const ax = Math.abs(px);
      const sx = px >= 0 ? 1 : -1;

      const qx = ax - hx;
      const qy = ay - hy;
      const ox = Math.max(qx, 0);
      const oy = Math.max(qy, 0);
      const outDist = Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - r;
      const inward = Math.max(0, -outDist);

      let rVal = 128;
      let gVal = 128;

      if (inward < edgeBand) {
        let nx = 0;
        let ny = 0;
        if (ox > 0 || oy > 0) {
          const len = Math.hypot(ox, oy) || 1;
          nx = (sx * ox) / len;
          ny = (sy * oy) / len;
        } else if (qx > qy) {
          nx = sx;
        } else {
          ny = sy;
        }

        const t = 1 - inward / edgeBand;
        const mag = Math.pow(t, power);
        rVal = Math.max(0, Math.min(255, Math.round(128 + nx * mag * 127)));
        gVal = Math.max(0, Math.min(255, Math.round(128 + ny * mag * 127)));
      }

      const idx = (pyIdx * width + pxIdx) * 4;
      data[idx] = rVal;
      data[idx + 1] = gVal;
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  try {
    return canvas.toDataURL('image/png');
  } catch {
    return '';
  }
}

interface OpticalFilterProps {
  id: string;
  mapUrl: string;
  scale: number;
}

function OpticalLensFilter({ id, mapUrl, scale }: OpticalFilterProps) {
  if (!mapUrl) return null;

  return (
    <filter
      id={id}
      x="0%"
      y="0%"
      width="100%"
      height="100%"
      colorInterpolationFilters="sRGB"
    >
      <feGaussianBlur in="SourceGraphic" stdDeviation="0.55" result="soft" />
      <feImage
        href={mapUrl}
        x="0%"
        y="0%"
        width="100%"
        height="100%"
        preserveAspectRatio="none"
        result="dispMap"
      />

      {/* Red wavelength dispersion pass */}
      <feDisplacementMap
        in="soft"
        in2="dispMap"
        scale={scale * 0.86}
        xChannelSelector="R"
        yChannelSelector="G"
        result="dispR"
      />
      <feColorMatrix
        in="dispR"
        type="matrix"
        values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
        result="chanR"
      />

      {/* Green wavelength center pass */}
      <feDisplacementMap
        in="soft"
        in2="dispMap"
        scale={scale}
        xChannelSelector="R"
        yChannelSelector="G"
        result="dispG"
      />
      <feColorMatrix
        in="dispG"
        type="matrix"
        values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
        result="chanG"
      />

      {/* Blue wavelength wider dispersion pass */}
      <feDisplacementMap
        in="soft"
        in2="dispMap"
        scale={scale * 1.15}
        xChannelSelector="R"
        yChannelSelector="G"
        result="dispB"
      />
      <feColorMatrix
        in="dispB"
        type="matrix"
        values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
        result="chanB"
      />

      {/* Screen-recombine RGB dispersion channels */}
      <feBlend in="chanR" in2="chanG" mode="screen" result="rg" />
      <feBlend in="rg" in2="chanB" mode="screen" />
    </filter>
  );
}

/**
 * Mounts shared SVG optical displacement filters (`#chiara-lg-pill` and
 * `#chiara-lg-panel`) once at the document root. Uses 0x0 positioning instead
 * of `display: none` so Chromium evaluates CSS `backdrop-filter: url(#...)`.
 */
export function LiquidGlassDefs() {
  const maps = React.useMemo(
    () => ({
      pill: buildLensDisplacementMap({
        width: 256,
        height: 64,
        radiusNorm: 0.46,
        edgeBand: 0.24,
        power: 1.65,
      }),
      panel: buildLensDisplacementMap({
        width: 256,
        height: 256,
        radiusNorm: 0.18,
        edgeBand: 0.16,
        power: 1.75,
      }),
    }),
    [],
  );

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      style={{
        position: 'fixed',
        width: 0,
        height: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      <defs>
        <OpticalLensFilter id="chiara-lg-pill" mapUrl={maps.pill} scale={18} />
        <OpticalLensFilter id="chiara-lg-panel" mapUrl={maps.panel} scale={22} />
      </defs>
    </svg>
  );
}

export type LiquidGlassTag = 'div' | 'nav' | 'aside' | 'section' | 'header' | 'span';

export interface LiquidGlassProps extends React.HTMLAttributes<HTMLElement> {
  as?: LiquidGlassTag;
  variant?: 'pill' | 'panel' | 'subtle';
  tone?: 'light' | 'dark';
  interactive?: boolean;
}

/**
 * Optical Liquid Glass lens surface that refracts content behind it with
 * edge-weighted displacement, subtle chromatic dispersion, specular rim
 * highlights, and pointer-reactive surface sheen.
 */
export const LiquidGlass = React.forwardRef<HTMLElement, LiquidGlassProps>(
  function LiquidGlass(
    {
      as = 'div',
      variant = 'panel',
      tone = 'light',
      interactive = true,
      className,
      children,
      onPointerMove,
      onPointerLeave,
      ...rest
    },
    forwardedRef,
  ) {
    const innerRef = React.useRef<HTMLElement | null>(null);
    const rafRef = React.useRef<number>(0);
    const pendingCoords = React.useRef<{ x: string; y: string } | null>(null);
    const reducedMotionRef = React.useRef(false);

    React.useEffect(() => {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      reducedMotionRef.current = mq.matches;
      const onChange = () => {
        reducedMotionRef.current = mq.matches;
      };
      mq.addEventListener('change', onChange);
      return () => {
        mq.removeEventListener('change', onChange);
        if (rafRef.current) {
          window.cancelAnimationFrame(rafRef.current);
          rafRef.current = 0;
        }
      };
    }, []);

    const setRef = (node: HTMLElement | null) => {
      innerRef.current = node;
      if (typeof forwardedRef === 'function') {
        forwardedRef(node);
      } else if (forwardedRef) {
        forwardedRef.current = node;
      }
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
      onPointerMove?.(e);
      if (!interactive || reducedMotionRef.current || e.pointerType !== 'mouse') return;

      const el = innerRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const px = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      const py = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
      pendingCoords.current = { x: `${px.toFixed(1)}%`, y: `${py.toFixed(1)}%` };

      if (rafRef.current) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = 0;
        const target = innerRef.current;
        const coords = pendingCoords.current;
        if (!target || !coords) return;
        target.style.setProperty('--lg-x', coords.x);
        target.style.setProperty('--lg-y', coords.y);
        target.style.setProperty('--lg-active', '1');
      });
    };

    const handlePointerLeave = (e: React.PointerEvent<HTMLElement>) => {
      onPointerLeave?.(e);
      if (!interactive) return;
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      innerRef.current?.style.setProperty('--lg-active', '0');
    };

    const Component = as as React.ElementType;

    return (
      <Component
        ref={setRef}
        data-lg-variant={variant}
        data-lg-tone={tone}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={cn('relative isolate liquid-glass-surface', className)}
        {...rest}
      >
        <span
          aria-hidden="true"
          className="lg-optics pointer-events-none absolute inset-0 -z-10 rounded-[inherit] overflow-hidden"
        >
          <span className="lg-refract" />
          <span className="lg-sheen" />
          <span className="lg-rim" />
        </span>
        {children}
      </Component>
    );
  },
);
