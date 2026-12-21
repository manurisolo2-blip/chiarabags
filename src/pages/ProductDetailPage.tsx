import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Check, MessageCircle, ShoppingBag, X, ZoomIn } from 'lucide-react';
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
  const { priceMode, setPriceMode, cartCount, addToCart, setCartOpen, setStickyBuyBarActive } = useStore();

  const [zoomImage, setZoomImage] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);
  const [slide, setSlide] = useState<0 | 1>(0);
  const [ctaOutOfView, setCtaOutOfView] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);

  const timerRef = useRef<number | null>(null);
  const inlineCtaRef = useRef<HTMLButtonElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setZoomImage(null);
    setJustAdded(false);
    setSlide(0);
    setCtaOutOfView(false);
    if (galleryRef.current) {
      galleryRef.current.scrollLeft = 0;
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
      document.title = 'Pieza no encontrada · CH. Chiara Bags';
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
        <p className="text-sm font-medium text-accent-burgundy mb-3">
          Pieza no encontrada
        </p>
        <h1 className="display-heading text-4xl sm:text-5xl font-semibold text-[#121212] mb-6">
          No encontramos ese modelo en la colección
        </h1>
        <Link
          to="/coleccion"
          className="min-h-[44px] inline-flex items-center gap-2 whitespace-nowrap px-7 py-3 rounded-full glass-ink text-[14px] font-medium hover:bg-[#D90429] transition-colors"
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

  const selectSlide = (idx: 0 | 1) => {
    setSlide(idx);
    const el = galleryRef.current;
    if (!el) return;
    el.scrollTo({
      left: idx * el.clientWidth,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  const handleGalleryScroll = () => {
    const el = galleryRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = el.scrollLeft >= el.clientWidth / 2 ? 1 : 0;
    if (idx !== slide) setSlide(idx);
  };

  const details = (
    <dl className="space-y-4 text-sm">
      <div>
        <dt className="text-sm font-semibold text-espresso">
          Medidas
        </dt>
        <dd className="tabular-nums text-[#121212] mt-0.5">{product.dimensions}</dd>
      </div>
      <div>
        <dt className="text-sm font-semibold text-espresso">
          Materialidad
        </dt>
        <dd className="text-[#121212] mt-0.5">{product.material}</dd>
      </div>
      <div>
        <dt className="text-sm font-semibold text-espresso">
          Correa &amp; uso
        </dt>
        <dd className="text-[#121212] mt-0.5">{product.strap}</dd>
      </div>
      <div>
        <dt className="text-sm font-semibold text-espresso">
          Qué entra
        </dt>
        <dd className="text-[#121212] mt-0.5">{product.capacityNote}</dd>
      </div>
    </dl>
  );

  return (
    <>
      <article className="mx-auto max-w-[94rem] w-full px-4 md:px-10 lg:px-12 pt-[calc(4.65rem+env(safe-area-inset-top,0px))] md:pt-24 pb-24">
        <div className="mb-1 md:mb-4">
          <Link
            to={collectionUrl}
            className="editorial-link min-h-[44px] inline-flex items-center gap-2 whitespace-nowrap text-sm font-medium text-ink-muted hover:text-[#D90429] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" strokeWidth={1.6} />
            <span>Volver a Colección</span>
          </Link>
        </div>

        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-14 items-start">
          <div className="relative min-w-0 w-full max-w-xl mx-auto lg:max-w-none lg:col-span-7 lg:sticky lg:top-28">
            <div
              ref={galleryRef}
              onScroll={handleGalleryScroll}
              className={`flex overflow-x-auto no-scrollbar snap-x snap-mandatory bg-surface product-gallery ${isNala ? 'nala-gallery' : 'aspect-[4/5]'}`}
            >
              <button
                type="button"
                onClick={() => setZoomImage(product.studioImage)}
                aria-label={`Ampliar vista estudio de ${product.name}`}
                tabIndex={slide === 0 ? 0 : -1}
                className="shrink-0 w-full h-full snap-center cursor-zoom-in"
              >
                <img
                  src={product.studioImage}
                  alt={`${product.name} fondo estudio`}
                  width={750}
                  height={1000}
                  fetchPriority="high"
                  className="size-full object-cover object-[50%_67%]"
                />
              </button>

              <button
                type="button"
                onClick={() => setZoomImage(product.lifestyleImage)}
                tabIndex={slide === 1 ? 0 : -1}
                aria-label={`Ampliar vista en uso de ${product.name}`}
                className="shrink-0 w-full h-full snap-center cursor-zoom-in"
              >
                <img
                  src={product.lifestyleImage}
                  alt={`${product.name} vista en uso`}
                  width={750}
                  height={1000}
                  loading="lazy"
                  className="size-full object-cover object-[50%_76%]"
                />
              </button>
            </div>

            <div className="absolute inset-x-3 top-3 pointer-events-none flex items-center justify-between gap-3">
              <div className="inline-flex items-center gap-0.5 liquid-glass rounded-full p-1 pointer-events-auto">
                {(['Estudio', 'En uso'] as const).map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={slide === idx}
                    onClick={() => selectSlide(idx as 0 | 1)}
                    className={`min-h-[44px] px-4 rounded-full text-xs whitespace-nowrap transition-colors cursor-pointer ${
                      slide === idx
                        ? 'glass-ink font-medium'
                        : 'text-ink'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <span aria-hidden="true" className="liquid-glass rounded-full size-11 grid place-items-center">
                <ZoomIn size={19} strokeWidth={1.6} />
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 self-start flex flex-col">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-accent-burgundy">
              {product.brand}
            </p>
            <h1 className="display-heading text-[2rem] sm:text-5xl text-espresso">{product.name}</h1>

            <LiquidGlass variant="panel" className="mt-4 p-1.5 rounded-2xl flex flex-col gap-0.5" role="group" aria-label="Forma de pago para la bolsa">
              {(['transfer', 'list'] as const).map(mode => {
                const transfer = mode === 'transfer';
                return (
                  <button type="button" key={mode} aria-pressed={priceMode === mode}
                    onClick={() => setPriceMode(mode)} className="payment-row">
                    <span>
                      <strong>{transfer ? 'Transferencia' : 'Precio de lista'}</strong>
                      <span>{transfer
                        ? `Ahorrás ${formatArs(transferSavings)}`
                        : `3 cuotas sin interés de ${formatArs(product.installmentAmount)}`}</span>
                    </span>
                    <strong className="tabular-nums">{formatArs(transfer ? product.transferPrice : product.listPrice)}</strong>
                  </button>
                );
              })}
            </LiquidGlass>

            <div className="flex items-center flex-wrap gap-3 my-3 lg:my-5">
              <p className="text-xs text-ink-muted">Color</p>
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


            <div className="flex flex-col gap-3">
              <button
                ref={inlineCtaRef}
                type="button"
                onClick={handleAdd}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 whitespace-nowrap px-6 py-4 rounded-full glass-ink text-sm font-medium tracking-[0.04em] hover:bg-[#D90429] transition-colors active:scale-[0.98] cursor-pointer"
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
                  className="w-full min-h-[44px] py-2 text-sm font-semibold text-accent-burgundy hover:underline cursor-pointer"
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
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 whitespace-nowrap px-6 py-3.5 rounded-full liquid-glass text-[#121212] text-[13px] font-normal hover:bg-[#E6D3CE] transition-colors active:scale-[0.98]"
              >
                <MessageCircle className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                <span>Consultar a Chiara por WhatsApp</span>
              </a>
            </div>

            <section aria-labelledby="piece-details" className="mt-8 pt-2">
              <h2 id="piece-details" className="font-serif text-2xl text-espresso">{isNala ? 'Detalles de la Nala' : 'Detalles del modelo'}</h2>
              <p className="my-3 text-base leading-[1.5] text-ink-muted">{product.curatorialNote}</p>
              {details}
              <Link to="/retiros" className="editorial-link mt-3 inline-flex min-h-11 items-center text-sm font-medium text-ink">
                Ver envíos y retiros
              </Link>
            </section>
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
              className="editorial-link min-h-[44px] inline-flex items-center whitespace-nowrap text-sm font-medium text-ink hover:text-[#D90429]"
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
                    className="block w-full aspect-[4/5] bg-surface overflow-hidden relative"
                  >
                    <img
                      src={item.studioImage}
                      alt={item.name}
                      width={750}
                      height={1000}
                      className="w-full h-full object-cover transition-transform duration-500 [@media(hover:hover)]:group-hover:scale-[1.03]"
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
                      <p className="text-xs font-medium text-ink-muted">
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
            className="fixed bottom-[calc(.6rem+env(safe-area-inset-bottom,0px))] inset-x-2 z-40 lg:hidden"
          >
            <LiquidGlass
              variant="panel"
              tone="light"
              className="w-full rounded-3xl p-3 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="font-serif text-base leading-tight text-[#121212] truncate">
                  {product.name}
                </p>
                <p className="tabular-nums text-xs font-semibold text-[#B80322]">
                  {formatArs(activePrice)}
                  <span className="font-normal text-[#5A5550] ml-1.5">
                    {priceMode === 'transfer' ? 'Transferencia' : 'Lista'}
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
                  className="min-h-[44px] px-5 rounded-full glass-ink text-[#F6F4EF] text-xs font-medium tracking-[0.04em] whitespace-nowrap hover:bg-[#D90429] active:scale-[0.97] transition-colors cursor-pointer"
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
              className="absolute top-6 right-6 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full liquid-glass text-ink transition-colors cursor-pointer"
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
              className="max-h-[88svh] max-w-full object-contain bg-[#EAE4DC]"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
