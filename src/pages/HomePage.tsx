import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin, ShieldCheck, Truck } from 'lucide-react';
import sobreChiara1Img from '../assets/images/lifestyle/sobre-chiara-1.webp';
import { FeaturedCarousel3D } from '../components/FeaturedCarousel3D';
import { ChiaraPendulumHero } from '../components/ChiaraPendulumHero';
import { LiquidGlass } from '../components/ui/liquid-glass';
import { BRAND_INFO, CURATED_BRANDS } from '../data/products';

export function HomePage() {
  const coverVeilRef = useRef<HTMLDivElement>(null);
  const coveredRef = useRef(false);
  const [heroCovered, setHeroCovered] = useState(false);

  useEffect(() => {
    let raf = 0;

    const syncCurtain = () => {
      raf = 0;
      const vh = Math.max(window.innerHeight, 1);
      const y = window.scrollY;
      const progress = Math.min(1, Math.max(0, y / vh));

      if (coverVeilRef.current) {
        coverVeilRef.current.style.opacity = (progress * 0.34).toFixed(3);
      }

      const nextCovered = y >= vh * 1.02;
      if (nextCovered !== coveredRef.current) {
        coveredRef.current = nextCovered;
        setHeroCovered(nextCovered);
      }
    };

    const scheduleSync = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(syncCurtain);
    };

    syncCurtain();
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });

    return () => {
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
      if (raf) {
        window.cancelAnimationFrame(raf);
      }
    };
  }, []);

  return (
    <div className="relative w-full">
      <div className="sticky top-0 z-0 h-[100svh] w-full overflow-hidden">
        <ChiaraPendulumHero paused={heroCovered} />
        <div
          ref={coverVeilRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 bg-[#121212] opacity-0 will-change-[opacity]"
        />
      </div>

      <div className="relative z-10 w-full bg-[#F6F4EF] shadow-[0_-24px_60px_rgba(18,18,18,0.16)]">
        <FeaturedCarousel3D />

      {/* Compact Córdoba Pickup & Payment Trust Strip */}
      <section
        aria-label="Logística en Córdoba y medios de pago"
        className="w-full px-6 md:px-10 lg:px-12 py-12 md:py-16 bg-[#EAE4DC]"
      >
        <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 items-start">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-[#B80322]">
              <MapPin className="w-4 h-4 shrink-0" strokeWidth={1.7} />
              <span className="text-[11px] font-medium tracking-[0.14em] uppercase">
                Nueva Córdoba
              </span>
            </div>
            <p className="font-serif text-xl text-[#121212]">Retiro coordinado en el día</p>
            <p className="text-xs text-[#5A5550] leading-relaxed">
              Podés probarte el modelo en punto céntrico antes de llevarlo.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-[#B80322]">
              <MapPin className="w-4 h-4 shrink-0" strokeWidth={1.7} />
              <span className="text-[11px] font-medium tracking-[0.14em] uppercase">
                Arroyito &amp; Río Tercero
              </span>
            </div>
            <p className="font-serif text-xl text-[#121212]">Entregas personales sin cargo</p>
            <p className="text-xs text-[#5A5550] leading-relaxed">
              Coordinamos día y horario fijo todas las semanas.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-[#121212]">
              <Truck className="w-4 h-4 shrink-0" strokeWidth={1.6} />
              <span className="text-[11px] font-medium tracking-[0.14em] uppercase">
                Todo el país
              </span>
            </div>
            <p className="font-serif text-xl text-[#121212]">Envíos embalados con seguimiento</p>
            <p className="text-xs text-[#5A5550] leading-relaxed">
              Despacho rápido por correo o encomienda a cualquier provincia.
            </p>
          </div>

          <LiquidGlass variant="panel" tone="light" className="rounded-2xl p-5 space-y-2">
            <div className="flex items-center gap-2 text-[#121212]">
              <ShieldCheck className="w-4 h-4 shrink-0 text-[#B80322]" strokeWidth={1.7} />
              <span className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#B80322]">
                15% OFF · 3 cuotas s/i
              </span>
            </div>
            <p className="text-xs text-[#5A5550] leading-relaxed">
              Elegí entre descuento por transferencia o 3 cuotas sin interés en toda la tienda.
            </p>
            <Link
              to="/retiros"
              className="editorial-link min-h-[44px] inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] font-medium text-[#121212] hover:text-[#D90429] transition-colors"
            >
              <span>Ver retiros y pedido especial</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" strokeWidth={1.6} />
            </Link>
          </LiquidGlass>
        </div>
      </section>

      {/* Editorial Curaduría Preview */}
      <section
        aria-label="Adelanto de curaduría"
        className="w-full px-6 md:px-10 lg:px-12 py-20 md:py-28 bg-[#EAE4DC]/45"
      >
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="relative lg:col-span-6 bg-[#EAE4DC] aspect-[4/3] overflow-hidden">
            <img
              src={sobreChiara1Img}
              alt="Selección curada de carteras en CH. Chiara Bags"
              width={750}
              height={1000}
              className="w-full h-full object-cover"
              loading="lazy"
              decoding="async"
            />
            <LiquidGlass
              variant="pill"
              tone="light"
              className="!absolute bottom-4 left-4 rounded-full px-4 py-1.5 text-[11px] font-medium tracking-[0.14em] uppercase text-[#121212]"
            >
              Curaduría · Córdoba
            </LiquidGlass>
          </div>

          <div className="lg:col-span-6 flex flex-col items-start">
            <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#B80322] mb-4">
              Sobre CH · Córdoba, Argentina
            </p>

            <h2 className="display-heading text-4xl sm:text-5xl font-semibold text-[#121212] mb-6">
              Detrás de la tienda estoy yo, Chiara
            </h2>

            <p className="text-[15px] md:text-base text-[#5A5550] leading-relaxed max-w-xl mb-6">
              {BRAND_INFO.manifestoParagraphs[0]}
            </p>

            <p className="font-serif text-lg md:text-xl text-[#121212] mb-8">
              {CURATED_BRANDS.join(' · ')}
            </p>

            <div className="flex flex-wrap items-center gap-5">
              <Link
                to="/sobre-ch"
                className="min-h-[44px] inline-flex items-center gap-2.5 whitespace-nowrap px-7 py-3 rounded-full bg-[#121212] text-[#F6F4EF] text-[13px] font-medium tracking-[0.04em] hover:bg-[#D90429] transition-colors active:scale-[0.97]"
              >
                <span>Leer historia completa</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" strokeWidth={1.6} />
              </Link>

              <Link
                to="/retiros"
                className="editorial-link min-h-[44px] inline-flex items-center whitespace-nowrap text-[13px] font-medium text-[#121212] hover:text-[#D90429] transition-colors"
              >
                Retiros en Córdoba &amp; envíos
              </Link>
            </div>
          </div>
        </div>
      </section>
      </div>
    </div>
  );
}
