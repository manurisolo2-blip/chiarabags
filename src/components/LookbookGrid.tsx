import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Check, ChevronDown, SlidersHorizontal, X } from 'lucide-react';
import {
  CATEGORIES,
  Category,
  PriceMode,
  PRODUCTS,
  formatArs,
} from '../data/products';
import { FLUID_SPRING_SNAPPY, triggerHaptic } from '../utils/fluidPhysics';
import { PriceModeToggle } from './PriceModeToggle';
import { LiquidGlass } from './ui/liquid-glass';

interface LookbookGridProps {
  activeCategory: Category;
  onCategoryChange: (cat: Category) => void;
  priceMode: PriceMode;
  onPriceModeChange: (mode: PriceMode) => void;
}

const ASYMMETRIC_SPANS_ALL = [
  'lg:col-span-7',
  'lg:col-span-5 lg:pt-14',
  'lg:col-span-4 lg:pt-6',
  'lg:col-span-8',
  'lg:col-span-5',
  'lg:col-span-3 lg:pt-12',
  'lg:col-span-4 lg:pt-4',
];

function getLayoutClasses(index: number, totalCount: number) {
  if (totalCount === 7) {
    return {
      colClass: ASYMMETRIC_SPANS_ALL[index % ASYMMETRIC_SPANS_ALL.length],
      aspectClass: index === 0 || index === 3 ? 'aspect-[5/4]' : 'aspect-[4/5]',
    };
  }
  if (totalCount === 1) {
    return { colClass: 'lg:col-span-7', aspectClass: 'aspect-[5/4]' };
  }
  if (totalCount === 2) {
    return index === 0
      ? { colClass: 'lg:col-span-7', aspectClass: 'aspect-[5/4]' }
      : { colClass: 'lg:col-span-5 lg:pt-12', aspectClass: 'aspect-[4/5]' };
  }
  return index % 3 === 0
    ? { colClass: 'lg:col-span-6', aspectClass: 'aspect-[5/4]' }
    : { colClass: 'lg:col-span-3 lg:pt-10', aspectClass: 'aspect-[4/5]' };
}

function getCategoryCount(category: Category): number {
  if (category === 'Todas') return PRODUCTS.length;
  return PRODUCTS.filter((item) => item.category === category).length;
}

export function LookbookGrid({
  activeCategory,
  onCategoryChange,
  priceMode,
  onPriceModeChange,
}: LookbookGridProps) {
  const prefersReduced = useReducedMotion();
  const [flippedIds, setFlippedIds] = useState<Set<string>>(() => new Set());
  const [menuOpen, setMenuOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!menuOpen) return;

    const activeIdx = Math.max(0, CATEGORIES.indexOf(activeCategory));
    const timerId = window.setTimeout(() => {
      optionRefs.current[activeIdx]?.focus();
    }, 30);

    const onPointerDown = (e: PointerEvent) => {
      if (!dropdownRef.current?.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(timerId);
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen, activeCategory]);

  const handleSelectCategory = (category: Category) => {
    triggerHaptic(8);
    onCategoryChange(category);
    setMenuOpen(false);
    triggerRef.current?.focus();
  };

  const handleListboxKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const count = CATEGORIES.length;
    const focusedIdx = optionRefs.current.findIndex((el) => el === document.activeElement);
    const currentIdx = focusedIdx >= 0 ? focusedIdx : Math.max(0, CATEGORIES.indexOf(activeCategory));

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      optionRefs.current[(currentIdx + 1) % count]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      optionRefs.current[(currentIdx - 1 + count) % count]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      optionRefs.current[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      optionRefs.current[count - 1]?.focus();
    }
  };

  const toggleLifestyle = (productId: string) => {
    setFlippedIds((prev) => {
      const next = new Set(prev);
      if (next.has(productId)) next.delete(productId);
      else next.add(productId);
      return next;
    });
  };

  const filteredProducts =
    activeCategory === 'Todas'
      ? PRODUCTS
      : PRODUCTS.filter((item) => item.category === activeCategory);

  const activeCount = getCategoryCount(activeCategory);

  return (
    <section
      id="coleccion"
      aria-label="Catálogo curado"
      className="w-full px-6 md:px-10 lg:px-12 pb-24"
    >
      {/* Integrated non-sticky header controls */}
      <div className="mb-6 md:mb-10 flex flex-col lg:flex-row lg:items-center justify-between gap-2 lg:gap-4">
        <div ref={dropdownRef} className="relative flex items-center gap-1 z-30">
          <button
            ref={triggerRef}
            type="button"
            aria-label={`Filtrar por categoría: ${activeCategory} (${activeCount})`}
            aria-haspopup="listbox"
            aria-expanded={menuOpen}
            aria-controls="category-filter-listbox"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="min-h-[44px] min-w-0 w-full sm:w-auto sm:min-w-[270px] justify-between inline-flex items-center gap-3 px-4 py-2 rounded-full liquid-glass text-[#121212] hover:bg-[#EAE4DC]/80 transition-[transform,color,background-color] duration-100 ease-out active:scale-[0.98] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5 min-w-0">
              <SlidersHorizontal className="w-4 h-4 text-[#5A5550] shrink-0" strokeWidth={1.7} />
              <span className="hidden sm:inline text-[11px] font-medium uppercase tracking-[0.12em] text-[#5A5550] shrink-0">
                Filtrar:
              </span>
              <span className="text-[13px] font-medium text-[#121212] truncate">
                {activeCategory}
              </span>
              <span className="tabular-nums text-xs text-[#5A5550] shrink-0">
                ({activeCount})
              </span>
            </span>

            <ChevronDown
              className={`w-4 h-4 text-[#5A5550] shrink-0 transition-transform duration-200 ${
                menuOpen ? 'rotate-180' : ''
              }`}
              strokeWidth={1.7}
            />
          </button>

          {activeCategory !== 'Todas' && (
            <button
              type="button"
              aria-label="Quitar filtro y ver todas las piezas"
              onClick={() => handleSelectCategory('Todas')}
              className="min-h-[44px] px-2 rounded-full text-xs font-medium text-[#5A5550] hover:text-[#D90429] hover:bg-[#EAE4DC]/70 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} />
              <span>Todas</span>
            </button>
          )}

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                id="category-filter-listbox"
                role="listbox"
                aria-label="Filtrar por categoría"
                onKeyDown={handleListboxKeyDown}
                initial={
                  prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }
                }
                animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
                exit={
                  prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }
                }
                transition={prefersReduced ? { duration: 0.14 } : FLUID_SPRING_SNAPPY}
                style={{ transformOrigin: 'top left' }}
                className="absolute top-[calc(100%+0.5rem)] left-0 w-full sm:w-[300px] rounded-2xl shadow-[0_18px_42px_rgba(18,18,18,0.14)]"
              >
                <LiquidGlass variant="panel" tone="light" className="w-full rounded-2xl p-2">
                  {CATEGORIES.map((category, idx) => {
                    const isActive = activeCategory === category;
                    const count = getCategoryCount(category);

                    return (
                      <button
                        key={category}
                        ref={(el) => {
                          optionRefs.current[idx] = el;
                        }}
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        onClick={() => handleSelectCategory(category)}
                        className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl flex items-center justify-between gap-3 text-left text-[13px] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#121212] ${
                          isActive
                            ? 'bg-[#121212] text-[#F6F4EF] font-medium'
                            : 'text-[#121212] hover:bg-[#EAE4DC]/80'
                        }`}
                      >
                        <span>{category}</span>
                        <span className="inline-flex items-center gap-2 shrink-0">
                          <span
                            className={`tabular-nums text-[11px] ${
                              isActive ? 'text-[#F6F4EF]/80' : 'text-[#5A5550]'
                            }`}
                          >
                            {count > 0 ? count : 'A pedido'}
                          </span>
                          {isActive && <Check className="w-4 h-4 shrink-0" strokeWidth={1.8} />}
                        </span>
                      </button>
                    );
                  })}
                </LiquidGlass>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <PriceModeToggle priceMode={priceMode} onChange={onPriceModeChange} />
      </div>

      {filteredProducts.length === 0 ? (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="bg-[#EAE4DC] px-8 py-16 md:px-14 md:py-20 max-w-3xl"
        >
          <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#B80322] mb-4">
            Categoría a pedido
          </p>
          <h2 className="display-heading text-3xl md:text-4xl font-semibold text-[#121212] mb-5">
            Todavía no hay mochilas en stock inmediato esta semana.
          </h2>
          <p className="text-[15px] text-[#5A5550] leading-relaxed mb-8 max-w-xl">
            Si estás buscando una mochila urbana, de viaje o para facultad de Gabriana, Good
            Company u Ona Saez, contame qué tamaño o color tenés en mente y la buscamos juntas.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/retiros#pedido-especial"
              className="min-h-[44px] inline-flex items-center gap-2 whitespace-nowrap px-6 py-3 rounded-full bg-[#121212] text-[#F6F4EF] text-xs font-medium tracking-[0.06em] uppercase hover:bg-[#D90429] transition-colors active:scale-[0.97]"
            >
              <span>Pedir búsqueda a Chiara</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" strokeWidth={1.6} />
            </Link>
            <button
              type="button"
              onClick={() => onCategoryChange('Todas')}
              className="min-h-[44px] inline-flex items-center whitespace-nowrap text-xs font-medium tracking-[0.06em] uppercase text-[#5A5550] hover:text-[#D90429] px-3 py-2 cursor-pointer"
            >
              Ver todo el catálogo
            </button>
          </div>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-x-7 gap-y-16 lg:gap-y-24 items-start">
          {filteredProducts.map((product, index) => {
            const { colClass, aspectClass } = getLayoutClasses(index, filteredProducts.length);
            const activePrice =
              priceMode === 'transfer' ? product.transferPrice : product.listPrice;
            const isFlipped = flippedIds.has(product.id);

            return (
              <motion.article
                key={product.id}
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className={`${colClass} group`}
              >
                <div className={`relative bg-[#EAE4DC] overflow-hidden ${aspectClass}`}>
                  <Link
                    to={`/coleccion/${product.slug}`}
                    state={{ category: activeCategory }}
                    data-cursor="VER PIEZA"
                    aria-label={`Ver detalles de ${product.name} (${product.brand})`}
                    className="block w-full h-full p-5 sm:p-7 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#121212]"
                  >
                    <img
                      src={product.studioImage}
                      alt={`${product.name} de ${product.brand} vista estudio`}
                      width={750}
                      height={1000}
                      className={`w-full h-full object-contain transition-[transform,opacity] duration-500 ease-out [@media(hover:hover)]:group-hover:scale-[1.03] [@media(hover:hover)]:group-hover:opacity-0 ${
                        isFlipped ? 'opacity-0' : 'opacity-100'
                      }`}
                      loading="lazy"
                      decoding="async"
                    />

                    <img
                      src={product.lifestyleImage}
                      fetchPriority="low"
                      alt={`${product.name} en uso real`}
                      width={750}
                      height={1000}
                      className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ease-out [@media(hover:hover)]:group-hover:opacity-100 ${
                        isFlipped ? 'opacity-100' : 'opacity-0'
                      }`}
                      loading="lazy"
                      decoding="async"
                    />

                    <AnimatePresence>
                      {priceMode === 'transfer' && (
                        <motion.span
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.2 }}
                          className="tabular-nums absolute top-4 left-4 z-10 px-2.5 py-1 rounded-full bg-[#D90429] text-[#F6F4EF] text-xs font-semibold tracking-[0.08em] uppercase whitespace-nowrap"
                        >
                          15% OFF
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </Link>

                  <button
                    type="button"
                    aria-pressed={isFlipped}
                    onClick={() => toggleLifestyle(product.id)}
                    aria-label={
                      isFlipped
                        ? `Ver foto de estudio de ${product.name}`
                        : `Ver foto en uso de ${product.name}`
                    }
                    className="lg:hidden inline-flex items-center justify-center absolute bottom-3 right-3 z-10 min-w-[44px] min-h-[44px] px-3.5 rounded-full liquid-glass text-[#121212] text-xs font-semibold tracking-[0.08em] uppercase whitespace-nowrap shadow-sm active:scale-[0.95] cursor-pointer"
                  >
                    {isFlipped ? 'Estudio' : 'En uso'}
                  </button>
                </div>

                <div className="pt-4 flex items-baseline justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mb-1">
                      <span className="text-[11px] font-medium tracking-[0.12em] uppercase text-[#5A5550]">
                        {product.brand}
                      </span>
                      <span aria-hidden="true" className="text-[#5A5550]/60 text-[11px]">
                        ·
                      </span>
                      <span className="text-[11px] font-normal text-[#5A5550]">
                        {product.capacityTag}
                      </span>
                      {product.linkedVariantId && (
                        <span
                          title={`Color: ${product.colorName}`}
                          className="inline-block w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: product.colorHex }}
                        />
                      )}
                    </div>
                    <h2 className="font-serif text-[1.4rem] md:text-[1.6rem] leading-tight text-[#121212] group-hover:text-[#D90429] transition-colors">
                      <Link
                        to={`/coleccion/${product.slug}`}
                        state={{ category: activeCategory }}
                        className="min-h-[44px] inline-flex items-center text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#121212] rounded-sm"
                      >
                        {product.name}
                      </Link>
                    </h2>
                  </div>

                  <div className="text-right shrink-0">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`${product.id}-${priceMode}`}
                        initial={prefersReduced ? false : { opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <p className="tabular-nums text-base md:text-lg font-medium text-[#121212]">
                          {formatArs(activePrice)}
                        </p>
                        {priceMode === 'transfer' ? (
                          <p className="tabular-nums text-xs text-[#48423D]">
                            Lista {formatArs(product.listPrice)}
                          </p>
                        ) : (
                          <p className="tabular-nums text-xs text-[#48423D]">
                            3 × {formatArs(product.installmentAmount)} s/i
                          </p>
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </section>
  );
}
