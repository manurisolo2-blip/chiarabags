import { useCallback, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PRODUCTS, Product, formatArs } from '../data/products';
import { LiquidGlass } from './ui/liquid-glass';

const FEATURED_SLUGS = [
  'bandolera-nala',
  'portacelular-mare-xl-natural',
  'cartera-dalk',
  'bolso-adele-negro',
  'sobre-felipa-negro',
];

const FEATURED_ITEMS: Product[] = FEATURED_SLUGS.map((slug) =>
  PRODUCTS.find((p) => p.slug === slug),
).filter((p): p is Product => Boolean(p));

export function FeaturedCarousel3D() {
  const prefersReduced = useReducedMotion();
  const navigate = useNavigate();
  const { priceMode } = useStore();
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const metricsRef = useRef<{ trackWidth: number; centers: number[] }>({
    trackWidth: 1,
    centers: [],
  });
  const rafRef = useRef<number>(0);
  const dragState = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });

  const measureMetrics = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    metricsRef.current = {
      trackWidth: Math.max(el.clientWidth, 1),
      centers: cardRefs.current.map((card) =>
        card ? card.offsetLeft + card.offsetWidth / 2 : 0,
      ),
    };
  }, []);

  const applyTilts = useCallback(() => {
    rafRef.current = 0;
    const el = trackRef.current;
    if (!el) return;
    if (prefersReduced) {
      for (const card of cardRefs.current) {
        if (card) card.style.transform = '';
      }
      return;
    }

    const { trackWidth, centers } = metricsRef.current;
    const viewportCenter = el.scrollLeft + trackWidth / 2;
    const halfSpan = Math.max(trackWidth * 0.55, 1);

    for (let i = 0; i < cardRefs.current.length; i++) {
      const card = cardRefs.current[i];
      if (!card) continue;
      const cardCenter = centers[i] ?? 0;
      const normalized = Math.max(-1, Math.min(1, (cardCenter - viewportCenter) / halfSpan));
      const rotateY = normalized * -9;
      const scale = 1 - Math.abs(normalized) * 0.035;
      card.style.transform = `translate3d(0,0,0) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
    }
  }, [prefersReduced]);

  const scheduleTilts = useCallback(() => {
    if (rafRef.current) return;
    rafRef.current = window.requestAnimationFrame(applyTilts);
  }, [applyTilts]);

  useEffect(() => {
    const el = trackRef.current;
    measureMetrics();
    applyTilts();

    const onResize = () => {
      measureMetrics();
      scheduleTilts();
    };

    const ro = typeof ResizeObserver !== 'undefined' && el ? new ResizeObserver(onResize) : null;
    if (ro && el) ro.observe(el);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', onResize);
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [measureMetrics, applyTilts, scheduleTilts]);

  const scrollByStep = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.min(el.clientWidth * 0.72, 420);
    el.scrollBy({ left: dir * step, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = trackRef.current;
    if (!el) return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active) return;
    const el = trackRef.current;
    if (!el) return;
    const delta = e.clientX - dragState.current.startX;
    if (Math.abs(delta) > 6) {
      dragState.current.moved = true;
    }
    el.scrollLeft = dragState.current.scrollLeft - delta;
  };

  const handlePointerUp = () => {
    dragState.current.active = false;
  };

  return (
    <section
      aria-label="En movimiento y uso real"
      className="w-full py-20 md:py-28 bg-[#F6F4EF] overflow-hidden"
    >
      <div className="w-full px-6 md:px-10 lg:px-12 flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 md:mb-14">
        <div>
          <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#B80322] mb-3">
            En movimiento · Uso real
          </p>
          <h2 className="display-heading text-4xl sm:text-5xl md:text-6xl font-semibold text-[#121212]">
            Cómo se llevan y qué entra
          </h2>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByStep(-1)}
              aria-label="Pieza anterior"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full liquid-glass text-[#121212] hover:bg-[#121212] hover:text-[#F6F4EF] transition-colors active:scale-[0.94] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.7} />
            </button>
            <button
              type="button"
              onClick={() => scrollByStep(1)}
              aria-label="Pieza siguiente"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full liquid-glass text-[#121212] hover:bg-[#121212] hover:text-[#F6F4EF] transition-colors active:scale-[0.94] cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" strokeWidth={1.7} />
            </button>
          </div>

          <Link
            to="/coleccion"
            className="editorial-link min-h-[44px] inline-flex items-center gap-1.5 text-[13px] font-medium text-[#121212] hover:text-[#D90429] transition-colors whitespace-nowrap"
          >
            <span>Ver todas</span>
            <ArrowUpRight className="w-4 h-4 shrink-0" strokeWidth={1.6} />
          </Link>
        </div>
      </div>

      {/* Full-width draggable 3D-perspective track driven via rAF without state re-renders */}
      <div
        ref={trackRef}
        onScroll={scheduleTilts}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
        style={{ perspective: '1200px' }}
        className="w-full px-6 md:px-10 lg:px-12 py-4 flex gap-6 md:gap-8 overflow-x-auto no-scrollbar snap-x snap-mandatory cursor-grab active:cursor-grabbing select-none"
      >
        {FEATURED_ITEMS.map((product, idx) => {
          const activePrice =
            priceMode === 'transfer' ? product.transferPrice : product.listPrice;

          return (
            <article
              key={product.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
              className="group shrink-0 w-[76vw] sm:w-[46vw] md:w-[34vw] lg:w-[27vw] snap-center"
            >
              <button
                type="button"
                data-cursor="VER PIEZA"
                onClick={() => {
                  if (dragState.current.moved) return;
                  navigate(`/coleccion/${product.slug}`);
                }}
                aria-label={`Ver ${product.name} (${product.brand})`}
                className="block w-full aspect-[4/5] bg-[#EAE4DC] overflow-hidden relative cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#121212]"
              >
                <img
                  src={product.lifestyleImage}
                  alt={`${product.name} en uso real`}
                  width={750}
                  height={1000}
                  draggable={false}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out [@media(hover:hover)]:group-hover:scale-[1.03]"
                  loading="lazy"
                  decoding="async"
                />

                <img
                  src={product.studioImage}
                  alt={`${product.name} vista estudio`}
                  width={750}
                  height={1000}
                  draggable={false}
                  className="hidden [@media(hover:hover)]:block absolute inset-0 w-full h-full object-contain p-5 md:p-7 bg-[#EAE4DC] opacity-0 group-hover:opacity-100 transition-opacity duration-500 ease-out"
                  loading="lazy"
                  decoding="async"
                />

                <LiquidGlass
                  as="span"
                  variant="subtle"
                  tone="light"
                  interactive={false}
                  className="!absolute top-3.5 left-3.5 px-2.5 py-1 rounded-full text-[#121212] text-[10px] font-medium tracking-[0.06em] uppercase whitespace-nowrap"
                >
                  {product.capacityTag}
                </LiquidGlass>

                <AnimatePresence>
                  {priceMode === 'transfer' && (
                    <motion.span
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                      className="tabular-nums absolute top-3.5 right-3.5 px-2.5 py-1 rounded-full bg-[#D90429] text-[#F6F4EF] text-[10px] font-semibold tracking-[0.08em] uppercase whitespace-nowrap"
                    >
                      15% OFF
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>

              <div className="pt-4 flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#5A5550]">
                    {product.brand}
                  </p>
                  <Link
                    to={`/coleccion/${product.slug}`}
                    onClick={(e) => {
                      if (dragState.current.moved) e.preventDefault();
                    }}
                    className="min-h-[44px] inline-flex items-center font-serif text-xl md:text-2xl leading-tight py-1 text-[#121212] hover:text-[#D90429] transition-colors"
                  >
                    {product.name}
                  </Link>
                </div>

                <div className="text-right shrink-0 pt-0.5">
                  <p className="tabular-nums text-base md:text-lg font-medium text-[#121212]">
                    {formatArs(activePrice)}
                  </p>
                  <p className="tabular-nums text-[11px] text-[#5A5550]">
                    {priceMode === 'transfer'
                      ? `Lista ${formatArs(product.listPrice)}`
                      : `3 × ${formatArs(product.installmentAmount)} s/i`}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
