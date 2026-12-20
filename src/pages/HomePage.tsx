import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, MapPin, ShieldCheck, Truck } from 'lucide-react';
import nalaLifestyle from '../assets/images/lifestyle/nala.webp';
import nalaStudio from '../assets/images/studio/nala.webp';
import sobreChiara1Img from '../assets/images/lifestyle/sobre-chiara-1.webp';
import { LiquidGlass } from '../components/ui/liquid-glass';
import { BRAND_INFO, CURATED_BRANDS, type Category } from '../data/products';
import { preloadRoute } from '../lib/routePreload';

const homeCategories = [
  { label: 'Carteras y bolsos', category: 'Carteras & Totes' },
  { label: 'Bandoleras', category: 'Bandoleras' },
  { label: 'Sobres', category: 'Sobres' },
] satisfies { label: string; category: Category }[];

export function HomePage() {
  return (
    <div className="bg-canvas">
      <section aria-labelledby="home-title" className="relative isolate overflow-hidden bg-surface pt-20 md:pt-24">
        <div className="mx-auto grid max-w-[90rem] items-center gap-5 px-5 pb-7 pt-3 md:grid-cols-[1fr_1.05fr] md:gap-10 md:px-10 md:pb-12 lg:px-16">
          <div className="relative isolate z-10 min-w-0 md:py-16">
            <span aria-hidden="true" className="chiara-hero-monogram">CH.</span>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-accent-burgundy">
              CH. Chiara · Córdoba
            </p>
            <h1 id="home-title" className="max-w-[14ch] text-balance font-serif text-[clamp(2.15rem,6.7vw,5.5rem)] leading-[1.1] text-ink">
              Carteras y bolsos elegidos por Chiara
            </h1>
            <p className="mt-2 max-w-[38ch] text-base leading-[1.5] text-ink-muted">
              Piezas para llevar todos los días, elegidas una por una.
            </p>
            <Link
              to="/coleccion"
              onFocus={() => preloadRoute('/coleccion')}
              onPointerEnter={() => preloadRoute('/coleccion')}
              className="mt-4 inline-flex min-h-11 items-center gap-3 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-canvas hover:bg-accent-burgundy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            >
              Ver colección <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <div className="chiara-window-light aspect-[6/5] md:aspect-[5/6] lg:aspect-[1/1]">
            <img src={nalaLifestyle} width={750} height={1000} fetchPriority="high"
              alt="Bandolera negra con hebilla, llevada cruzada sobre una chaqueta clara"
              className="h-full w-full rounded-sm bg-[#D8C8B5] object-cover object-[center_74%]" />
          </div>
        </div>
      </section>

      <nav aria-labelledby="home-categories" className="mx-auto max-w-[90rem] px-5 pt-12 md:px-10 lg:px-16">
        <h2 id="home-categories" className="font-serif text-3xl leading-[1.1] md:text-4xl">Comprá por categoría</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-3">
          {homeCategories.map(({ label, category }) => (
            <li key={category}>
              <Link to={`/coleccion?categoria=${encodeURIComponent(category)}#catalogo`}
                className="flex min-h-12 items-center justify-between gap-3 border border-[#DDD5CA] px-4 py-3 text-sm font-medium hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
                {label} <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section aria-labelledby="home-capacity" className="mx-auto grid max-w-[90rem] items-center gap-5 px-5 py-12 md:grid-cols-2 md:gap-12 md:px-10 md:py-20 lg:px-16">
        <div className="aspect-[4/3] overflow-hidden rounded-sm bg-surface">
          <img src={nalaStudio} width={750} height={1000} alt="Bandolera Nala de frente, con correa y hebilla"
            loading="lazy" decoding="async" className="h-full w-full object-contain" />
        </div>
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-accent-burgundy">Bandolera Nala · Gabriana</p>
          <h2 id="home-capacity" className="font-serif text-4xl leading-[1.1] md:text-5xl">Cómo se llevan y qué entra</h2>
          <p className="mt-3 max-w-[38ch] text-base leading-[1.5] text-ink-muted">
            Mirá la Nala puesta para comparar la escala. Si tenés dudas sobre lo que entra, consultale a Chiara.
          </p>
          <Link to="/coleccion/bandolera-nala"
            className="editorial-link mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-ink">
            Ver Bandolera Nala <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>
      {/* Editorial Curaduría Preview */}
      <section
        aria-label="Adelanto de curaduría"
        className="w-full px-5 md:px-10 lg:px-12 py-12 md:py-20 bg-[#EAE4DC]/45"
      >
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-16 items-center">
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

            <h2 className="display-heading text-4xl sm:text-5xl leading-[1.1] font-semibold text-[#121212] mb-3">
              Detrás de la tienda estoy yo, Chiara
            </h2>

            <p className="text-base text-[#5A5550] leading-normal max-w-xl mb-4">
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
      {/* Compact Córdoba Pickup & Payment Trust Strip */}
      <section
        aria-label="Logística en Córdoba y medios de pago"
        className="w-full px-5 md:px-10 lg:px-12 py-12 md:py-16 bg-[#EAE4DC]"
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

    </div>
  );
}
