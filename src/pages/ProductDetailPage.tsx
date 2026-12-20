import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Check, MessageCircle, ShoppingBag, X } from 'lucide-react';
import { LiquidGlass } from '../components/ui/liquid-glass';
import { useStore } from '../context/StoreContext';
import {
  CATEGORIES,
  PRODUCTS,
  buildWhatsAppLink,
  formatArs,
  getProductBySlug,
} from '../data/products';
import { FLUID_SPRING_SNAPPY } from '../utils/fluidPhysics';

export function ProductDetailPage() {
  const prefersReduced = useReducedMotion();
  const { state } = useLocation();
  const category = CATEGORIES.find((item) => item === state?.category);
  const collectionUrl = category && category !== 'Todas'
    ? `/coleccion?categoria=${encodeURIComponent(category)}#catalogo`
    : '/coleccion#catalogo';
  const { slug } = useParams<{ slug: string }>();
  const product = slug ? getProductBySlug(slug) : undefined;
  const isNala = product?.id === 'bandolera-nala';
  const { priceMode, cartCount, addToCart, setCartOpen, setStickyBuyBarActive } = useStore();

  const [zoomImage, setZoomImage] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);
  const [mobileSlide, setMobileSlide] = useState<0 | 1>(0);
  const [ctaOutOfView, setCtaOutOfView] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);

  const timerRef = useRef<number | null>(null);
  const inlineCtaRef = useRef<HTMLButtonElement>(null);
  const mobileGalleryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setZoomImage(null);
    setJustAdded(false);
    setMobileSlide(0);
    setCtaOutOfView(false);
    if (mobileGalleryRef.current) {
      mobileGalleryRef.current.scrollLeft = 0;
    }
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      setStickyBuyBarActive(false);
    };
  }, [slug, setStickyBuyBarActive]);

  useEffect(() => {
    if (!product) {
      document.title = 'Pieza no encontrada — CH. Chiara Bags';
      return;
    }
    document.title = `${product.name} · ${formatArs(product.transferPrice)} | CH. Chiara Bags`;

    const existing = document.getElementById('product-jsonld');
    if (existing) existing.remove();

    const script = document.createElement('script');
    script.id = 'product-jsonld';
    script.type = 'application/ld+json';
    script.text = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      brand: { '@type': 'Brand', name: product.brand },
      category: product.category,
      description: product.curatorialNote,
      offers: {
        '@type': 'Offer',
        priceCurrency: 'ARS',
        price: product.transferPrice,
        ...(isNala ? {} : { availability: 'https://schema.org/InStock' }),
      },
    });
    document.head.appendChild(script);

    return () => {
      const node = document.getElementById('product-jsonld');
      if (node) node.remove();
    };
  }, [product, isNala]);

  useEffect(() => {
    const ctaEl = inlineCtaRef.current;
    if (!ctaEl || !product) {
      setCtaOutOfView(false);
      return;
    }

    const ctaObserver = new IntersectionObserver(
      ([entry]) => {
        setCtaOutOfView(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
      },
      { threshold: 0.1 },
    );
    ctaObserver.observe(ctaEl);

    const footerEl = document.querySelector('footer');
    let footerObserver: IntersectionObserver | null = null;
    if (footerEl) {
      footerObserver = new IntersectionObserver(
        ([entry]) => {
          setFooterVisible(entry.isIntersecting);
        },
        { threshold: 0.05 },
      );
      footerObserver.observe(footerEl);
    }

    return () => {
      ctaObserver.disconnect();
      footerObserver?.disconnect();
    };
  }, [product]);

  const showStickyMobileBar = Boolean(product) && ctaOutOfView && !footerVisible;

  useEffect(() => {
    setStickyBuyBarActive(showStickyMobileBar);
  }, [showStickyMobileBar, setStickyBuyBarActive]);

  useEffect(() => {
    if (!zoomImage) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomImage(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomImage]);

  if (!product) {
    return (
      <section className="w-full px-6 md:px-10 lg:px-12 pt-36 pb-28 min-h-[70vh] flex flex-col items-start justify-center">
        <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#B80322] mb-3">
          Pieza no encontrada
        </p>
        <h1 className="display-heading text-4xl sm:text-5xl font-semibold text-[#121212] mb-6">
          No encontramos ese modelo en la colección
        </h1>
        <Link
          to="/coleccion"
          className="min-h-[44px] inline-flex items-center gap-2 whitespace-nowrap px-7 py-3 rounded-full bg-[#121212] text-[#F6F4EF] text-[13px] font-medium hover:bg-[#D90429] transition-colors"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={1.6} />
          <span>Volver al catálogo</span>
        </Link>
      </section>
    );
  }

  const linkedVariant = product.linkedVariantId
    ? PRODUCTS.find((p) => p.id === product.linkedVariantId)
    : undefined;

  const variantGroup = linkedVariant
    ? [product, linkedVariant].sort((a, b) => a.name.localeCompare(b.name))
    : null;

  const relatedProducts = PRODUCTS.filter(
    (p) => p.id !== product.id && p.id !== product.linkedVariantId,
  ).slice(0, 3);

  const transferSavings = product.listPrice - product.transferPrice;
  const activePrice = priceMode === 'transfer' ? product.transferPrice : product.listPrice;

  const handleAdd = () => {
    addToCart(product);
    setJustAdded(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setJustAdded(false);
      timerRef.current = null;
    }, 2400);
  };

  const selectMobileSlide = (idx: 0 | 1) => {
    setMobileSlide(idx);
    const el = mobileGalleryRef.current;
    if (!el) return;
    el.scrollTo({
      left: idx * el.clientWidth,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  const handleMobileGalleryScroll = () => {
    const el = mobileGalleryRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth) as 0 | 1;
    if (idx !== mobileSlide) setMobileSlide(idx);
  };

  const details = (
    <dl className="space-y-4 text-sm">
      <div>
        <dt className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#5A5550]">
          Medidas
        </dt>
        <dd className="tabular-nums text-[#121212] mt-0.5">{product.dimensions}</dd>
      </div>
      <div>
        <dt className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#5A5550]">
          Materialidad
        </dt>
        <dd className="text-[#121212] mt-0.5">{product.material}</dd>
      </div>
      <div>
        <dt className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#5A5550]">
          Correa &amp; uso
        </dt>
        <dd className="text-[#121212] mt-0.5">{product.strap}</dd>
      </div>
      <div>
        <dt className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#5A5550]">
          Qué entra
        </dt>
        <dd className="text-[#121212] mt-0.5">{product.capacityNote}</dd>
      </div>
    </dl>
  );

  return (
    <>
      <article className={`w-full md:px-10 lg:px-12 md:pt-36 pb-24 ${isNala ? 'px-5 pt-24' : 'px-6 pt-28'}`}>
        <div className={isNala ? "mb-2 md:mb-8" : "mb-6 md:mb-8"}>
          <Link
            to={collectionUrl}
            className="editorial-link min-h-[44px] inline-flex items-center gap-2 whitespace-nowrap text-xs font-medium tracking-[0.12em] uppercase text-[#5A5550] hover:text-[#D90429] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={1.6} />
            <span>Volver a Colección</span>
          </Link>
        </div>

        <div className={`w-full grid grid-cols-1 lg:grid-cols-12 lg:gap-14 items-start ${isNala ? 'gap-4' : 'gap-8'}`}>
          {/* Mobile horizontal snap gallery so pricing & CTA appear much higher */}
          <div className="lg:hidden">
            <div
              ref={mobileGalleryRef}
              onScroll={handleMobileGalleryScroll}
              className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory bg-[#EAE4DC]"
            >
              <button
                type="button"
                onClick={() => setZoomImage(product.studioImage)}
                aria-label={`Ampliar vista estudio de ${product.name}`}
                className={`shrink-0 w-full snap-center cursor-pointer ${isNala ? 'aspect-[7/6] p-3' : 'aspect-[4/5] p-6'}`}
              >
                <img
                  src={product.studioImage}
                  alt={`${product.name} fondo estudio`}
                  width={750}
                  height={1000}
                  fetchPriority="high"
                  className="w-full h-full object-contain"
                />
              </button>

              <button
                type="button"
                onClick={() => setZoomImage(product.lifestyleImage)}
                aria-label={`Ampliar vista en uso de ${product.name}`}
                className={`shrink-0 w-full snap-center overflow-hidden cursor-pointer ${isNala ? 'aspect-[7/6]' : 'aspect-[4/5]'}`}
              >
                <img
                  src={product.lifestyleImage}
                  alt={`${product.name} vista en uso`}
                  width={750}
                  height={1000}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </button>
            </div>

            <div className="mt-3 flex items-center justify-between gap-3">
              <div className="inline-flex items-center gap-1.5 bg-[#EAE4DC] rounded-full p-1">
                {(['Estudio', 'En uso'] as const).map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={mobileSlide === idx}
                    onClick={() => selectMobileSlide(idx as 0 | 1)}
                    className={`min-h-[44px] px-4 rounded-full text-xs whitespace-nowrap transition-colors cursor-pointer ${
                      mobileSlide === idx
                        ? 'bg-[#121212] text-[#F6F4EF] font-medium'
                        : 'text-[#5A5550]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <span className="tabular-nums text-[11px] font-medium text-[#5A5550] tracking-[0.08em]">
                {mobileSlide + 1} / 2 · Tocar para ampliar
              </span>
            </div>
          </div>

          {/* Desktop Full-height vertical gallery */}
          <div className="hidden lg:flex lg:col-span-7 flex-col gap-6">
            <button
              type="button"
              data-cursor="ZOOM"
              onClick={() => setZoomImage(product.studioImage)}
              aria-label={`Ampliar vista estudio de ${product.name}`}
              className="block w-full bg-[#EAE4DC] aspect-[4/5] p-10 md:p-14 overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#121212]"
            >
              <img
                src={product.studioImage}
                alt={`${product.name} fondo estudio`}
                width={750}
                height={1000}
                fetchPriority="high"
                className="w-full h-full object-contain"
              />
            </button>

            <button
              type="button"
              data-cursor="ZOOM"
              onClick={() => setZoomImage(product.lifestyleImage)}
              aria-label={`Ampliar vista en uso de ${product.name}`}
              className="block w-full bg-[#EAE4DC] aspect-[4/5] overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#121212]"
            >
              <img
                src={product.lifestyleImage}
                alt={`${product.name} vista en uso`}
                width={750}
                height={1000}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </button>
          </div>

          {/* Sticky info & purchase column */}
          <div className="lg:col-span-5 lg:sticky lg:top-32 self-start flex flex-col">
            {isNala ? (
              <>
                <p className="mb-1 text-xs font-medium uppercase tracking-[0.12em] text-ink-muted">
                  {product.brand} · {product.category}
                </p>
                <h1 className="font-serif text-4xl leading-[1.1] text-ink sm:text-5xl">{product.name}</h1>
                <div className="mt-3 space-y-1 tabular-nums">
                  <p className="text-xl font-semibold text-ink">{formatArs(product.listPrice)}</p>
                  <p className="text-sm leading-[1.5] text-ink-muted">3 cuotas sin interés de {formatArs(product.installmentAmount)}</p>
                  <p className="text-sm leading-[1.5] text-ink-muted">
                    <span className="font-semibold text-accent-burgundy">{formatArs(product.transferPrice)}</span> por transferencia
                  </p>
                </div>
              </>
            ) : (
              <>
                <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#5A5550] mb-3">
                  {product.brand} · {product.category} · {product.capacityTag}
                </p>

                <h1 className="display-heading text-4xl sm:text-5xl font-semibold text-[#121212] mb-5">
                  {product.name}
                </h1>

                <p className="text-[15px] md:text-base text-[#5A5550] leading-relaxed mb-8">
                  {product.curatorialNote}
                </p>

                {/* Price breakdown */}
                <LiquidGlass variant="panel" tone="light" className="rounded-2xl p-6 mb-8">
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#D90429] text-[#F6F4EF] text-[10px] font-semibold tracking-[0.08em] uppercase whitespace-nowrap">
                      15% OFF Transferencia
                    </span>
                    <span className="tabular-nums text-2xl sm:text-3xl font-semibold text-[#B80322]">
                      {formatArs(product.transferPrice)}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between gap-2 text-sm text-[#121212] mt-3">
                    <span>Precio lista</span>
                    <span className="tabular-nums font-medium">{formatArs(product.listPrice)}</span>
                  </div>

                  <p className="tabular-nums text-xs font-medium text-[#B80322] mt-2">
                    Ahorrás {formatArs(transferSavings)} abonando por transferencia bancaria.
                  </p>

                  <p className="tabular-nums text-xs text-[#5A5550] mt-1">
                    O hasta 3 cuotas sin interés de {formatArs(product.installmentAmount)}
                    {priceMode === 'transfer' ? ' · Descuento aplicado en bolsa.' : ''}
                  </p>
                </LiquidGlass>
              </>
            )}

            {/* Color / variant switcher */}
            <div className={isNala ? "my-4" : "mb-8"}>
              <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#5A5550] mb-3">
                {isNala ? "Color" : <>Color seleccionado: <span className="text-[#121212]">{product.colorName}</span></>}
              </p>
              {variantGroup ? (
                <div className="flex flex-wrap items-center gap-3">
                  {variantGroup.map((variant) => {
                    const selected = variant.id === product.id;
                    return (
                      <Link
                        key={variant.id}
                        to={`/coleccion/${variant.slug}`}
                        className={`min-h-[44px] inline-flex items-center gap-2.5 whitespace-nowrap px-4 py-2 rounded-full text-xs transition-colors ${
                          selected
                            ? 'bg-[#121212] text-[#F6F4EF] font-medium'
                            : 'bg-[#EAE4DC] text-[#121212] hover:bg-[#E6D3CE]'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: variant.colorHex }}
                        />
                        <span>{variant.colorName}</span>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#EAE4DC] text-xs text-[#121212]">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: product.colorHex }}
                  />
                  <span>{product.colorName}</span>
                </div>
              )}
            </div>

            {!isNala && <div className="mb-9">{details}</div>}

            <div className="flex flex-col gap-3">
              <button
                ref={inlineCtaRef}
                type="button"
                onClick={handleAdd}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 whitespace-nowrap px-6 py-4 rounded-full bg-[#121212] text-[#F6F4EF] text-[13px] font-medium tracking-[0.04em] hover:bg-[#D90429] transition-colors active:scale-[0.98] cursor-pointer"
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4 shrink-0" strokeWidth={1.8} />
                    <span>Agregada a tu bolsa</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                    <span>Agregar a la bolsa</span>
                  </>
                )}
              </button>

              {justAdded && (
                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  className="w-full min-h-[44px] py-2 text-xs font-semibold tracking-[0.08em] uppercase text-[#D90429] hover:underline cursor-pointer"
                >
                  Ir a revisar tu bolsa
                </button>
              )}

              <a
                href={buildWhatsAppLink(
                  `Hola Chiara! Estaba viendo ${product.name} (${product.brand}) en la web y quería consultar medidas o ver si entra lo que llevo todos los días.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 whitespace-nowrap px-6 py-3.5 rounded-full bg-[#EAE4DC] text-[#121212] text-[13px] font-normal hover:bg-[#E6D3CE] transition-colors active:scale-[0.98]"
              >
                <MessageCircle className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                <span>Consultar a Chiara por WhatsApp</span>
              </a>
            </div>

            {isNala && (
              <section aria-labelledby="nala-details" className="mt-7 border-t border-[#DDD5CA] pt-5">
                <h2 id="nala-details" className="font-serif text-2xl leading-[1.1] text-ink">Detalles de la Nala</h2>
                <p className="my-3 text-base leading-[1.5] text-ink-muted">{product.curatorialNote}</p>
                {details}
                <Link to="/retiros" className="editorial-link mt-3 inline-flex min-h-11 items-center text-sm font-medium text-ink">
                  Ver envíos y retiros
                </Link>
              </section>
            )}
          </div>
        </div>

        {/* Related pieces */}
        <section aria-label="Otras piezas sugeridas" className="w-full mt-24 md:mt-32">
          <div className="flex items-baseline justify-between gap-4 mb-10">
            <h2 className="display-heading text-3xl sm:text-4xl font-semibold text-[#121212]">
              También en esta selección
            </h2>
            <Link
              to="/coleccion"
              className="editorial-link min-h-[44px] inline-flex items-center whitespace-nowrap text-xs font-medium uppercase tracking-[0.12em] text-[#121212] hover:text-[#D90429]"
            >
              Ver todo
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 md:gap-8">
            {relatedProducts.map((item) => {
              const price = priceMode === 'transfer' ? item.transferPrice : item.listPrice;
              return (
                <article key={item.id} className="group">
                  <Link
                    to={`/coleccion/${item.slug}`}
                    data-cursor="VER PIEZA"
                    className="block w-full aspect-[4/5] bg-[#EAE4DC] p-5 overflow-hidden relative"
                  >
                    <img
                      src={item.studioImage}
                      alt={item.name}
                      width={750}
                      height={1000}
                      className="w-full h-full object-contain transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                    <img
                      src={item.lifestyleImage}
                      alt={`${item.name} detalle`}
                      width={750}
                      height={1000}
                      className="hidden [@media(hover:hover)]:block absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                      loading="lazy"
                    />
                  </Link>
                  <div className="pt-3 flex items-baseline justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] font-medium tracking-[0.12em] uppercase text-[#5A5550]">
                        {item.brand}
                      </p>
                      <Link
                        to={`/coleccion/${item.slug}`}
                        className="min-h-[44px] inline-flex items-center font-serif text-lg text-[#121212] hover:text-[#D90429] transition-colors"
                      >
                        {item.name}
                      </Link>
                    </div>
                    <span className="tabular-nums text-sm font-medium text-[#121212] shrink-0">
                      {formatArs(price)}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </article>

      {/* Sticky Mobile Buy Bar */}
      <AnimatePresence>
        {showStickyMobileBar && (
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { y: '100%', opacity: 0 }}
            animate={prefersReduced ? { opacity: 1 } : { y: 0, opacity: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { y: '100%', opacity: 0 }}
            transition={prefersReduced ? { duration: 0.15 } : FLUID_SPRING_SNAPPY}
            className="fixed bottom-0 inset-x-0 z-40 lg:hidden"
          >
            <LiquidGlass
              variant="panel"
              tone="light"
              interactive={false}
              className="w-full px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="font-serif text-base leading-tight text-[#121212] truncate">
                  {product.name}
                </p>
                <p className="tabular-nums text-xs font-semibold text-[#B80322]">
                  {formatArs(activePrice)}
                  <span className="font-normal text-[#5A5550] ml-1.5">
                    {priceMode === 'transfer' ? '· 15% OFF' : '· 3 cuotas'}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {cartCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setCartOpen(true)}
                    aria-label={`Ver bolsa (${cartCount})`}
                    className="min-w-[44px] min-h-[44px] px-3 rounded-full bg-[#EAE4DC] text-[#121212] text-xs font-semibold tabular-nums inline-flex items-center justify-center gap-1 cursor-pointer active:scale-[0.95]"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.7} />
                    <span>{cartCount}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleAdd}
                  className="min-h-[44px] px-5 rounded-full bg-[#121212] text-[#F6F4EF] text-xs font-medium tracking-[0.04em] whitespace-nowrap hover:bg-[#D90429] active:scale-[0.97] transition-colors cursor-pointer"
                >
                  {justAdded ? 'Agregada' : 'Agregar'}
                </button>
              </div>
            </LiquidGlass>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {zoomImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setZoomImage(null)}
            className="fixed inset-0 z-[80] bg-[#121212]/90 flex items-center justify-center p-4 md:p-10 cursor-zoom-out"
          >
            <button
              type="button"
              onClick={() => setZoomImage(null)}
              aria-label="Cerrar vista ampliada"
              className="absolute top-6 right-6 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-[#F6F4EF] text-[#121212] hover:bg-[#D90429] hover:text-[#F6F4EF] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={1.6} />
            </button>
            <motion.img
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
              src={zoomImage}
              alt={product.name}
              className="max-h-[88vh] max-w-full object-contain bg-[#EAE4DC]"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
