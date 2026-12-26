import { useEffect, useRef } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Minus, Plus, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  DeliveryOption,
  buildWhatsAppLink,
  formatArs,
} from '../data/products';
import {
  FLUID_SPRING_DEFAULT,
  project,
  triggerHaptic,
  withReleaseVelocity,
} from '../utils/fluidPhysics';
import { LiquidGlass } from './ui/liquid-glass';

const DELIVERY_OPTIONS: DeliveryOption[] = [
  'Retiro Nueva Córdoba',
  'Retiro Arroyito',
  'Retiro Río Tercero',
  'Envío a coordinar',
];

export function CartDrawer() {
  const prefersReduced = useReducedMotion();
  const {
    cart,
    cartOpen,
    setCartOpen,
    priceMode,
    setPriceMode,
    delivery,
    setDelivery,
    updateQuantity,
    removeItem,
  } = useStore();
  const exitVelocity = useRef(0);
  const drawerRef = useRef<HTMLElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  const dragX = useMotionValue(0);
  const panelWidth = Math.min(document.documentElement.clientWidth, 448);
  const scrimOpacity = useTransform(dragX, [0, panelWidth], [1, 0]);

  useEffect(() => {
    if (cartOpen) {
      prevFocusRef.current = document.activeElement as HTMLElement | null;
      exitVelocity.current = 0;
      const timer = window.setTimeout(() => closeBtnRef.current?.focus({ preventScroll: true }), 60);
      return () => window.clearTimeout(timer);
    } else if (prevFocusRef.current) {
      const opener = prevFocusRef.current;
      const target = opener.isConnected && opener.getClientRects().length
        ? opener
        : document.getElementById('navbar-cart-button');
      target?.focus({ preventScroll: true });
      prevFocusRef.current = null;
    }
  }, [cartOpen]);

  useEffect(() => {
    if (!cartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCartOpen(false);
        return;
      }
      if (e.key !== 'Tab' || !drawerRef.current) return;
      const focusables = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>('button, a, input, [tabindex]:not([tabindex="-1"])'),
      ).filter((el) => !el.hasAttribute('disabled'));
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cartOpen, setCartOpen]);

  const focusAfterRemoval = (index: number) => {
    const rows = drawerRef.current?.querySelectorAll<HTMLButtonElement>('[data-cart-decrement]');
    const next = rows?.[index + 1] ?? rows?.[index - 1] ?? closeBtnRef.current;
    next?.focus();
  };

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const projectedX = info.offset.x + project(info.velocity.x, 0.992);
    const width = drawerRef.current?.offsetWidth ?? panelWidth;
    if (info.offset.x > 12 && projectedX > width * .32) {
      triggerHaptic(10);
      exitVelocity.current = Math.max(0, info.velocity.x);
      setCartOpen(false);
    }
  };

  const listSubtotal = cart.reduce(
    (sum, item) => sum + item.product.listPrice * item.quantity,
    0,
  );
  const transferSubtotal = cart.reduce(
    (sum, item) => sum + item.product.transferPrice * item.quantity,
    0,
  );
  const transferSavings = Math.max(0, listSubtotal - transferSubtotal);
  const installmentAmount = Math.floor(listSubtotal / 3);
  const activeTotal = priceMode === 'transfer' ? transferSubtotal : listSubtotal;

  const whatsappCheckoutHref = (() => {
    const lines = cart.map((item) => {
      const unitPrice =
        priceMode === 'transfer' ? item.product.transferPrice : item.product.listPrice;
      return `- ${item.quantity}x ${item.product.name} (${item.product.brand}) · ${formatArs(
        unitPrice * item.quantity,
      )}`;
    });

    const paymentLine =
      priceMode === 'transfer'
        ? 'Método de pago: Transferencia bancaria (15% OFF)'
        : `Método de pago: 3 cuotas sin interés de ${formatArs(installmentAmount)}`;

    const message = [
      'Hola Chiara! Te paso mi pedido desde la web de CH. Chiara Bags:',
      '',
      ...lines,
      '',
      paymentLine,
      `Entrega / retiro: ${delivery}`,
      `Total a abonar: ${formatArs(activeTotal)}`,
    ].join('\n');

    return buildWhatsAppLink(message);
  })();

  return (
    <AnimatePresence>
      {cartOpen && (
        <div
          className="fixed inset-0 z-[70] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Bolsa de compra"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.22 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0"
          >
            <motion.div
              style={{ opacity: prefersReduced ? 1 : scrimOpacity }}
              className="w-full h-full bg-[#121212]/40 backdrop-blur-[2px]"
            />
          </motion.div>

          <motion.aside
            ref={drawerRef}
            style={{ x: prefersReduced ? undefined : dragX }}
            drag={prefersReduced ? false : 'x'}
            dragDirectionLock
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={{ left: .06, right: .96 }}
            dragMomentum={false}
            dragTransition={{ bounceStiffness: 520, bounceDamping: 46 }}
            onDragEnd={handleDragEnd}
            initial={prefersReduced ? { opacity: 0 } : { x: panelWidth }}
            animate={prefersReduced ? { opacity: 1 } : { x: 0 }}
            exit={prefersReduced ? { opacity: 0 } : 'closed'}
            variants={{
              closed: () => ({
                x: drawerRef.current?.offsetWidth ?? panelWidth,
                transition: withReleaseVelocity(exitVelocity.current, FLUID_SPRING_DEFAULT),
              }),
            }}
            transition={prefersReduced ? { duration: 0 } : FLUID_SPRING_DEFAULT}
            className="relative z-10 w-full max-w-md h-[100dvh] flex flex-col shadow-2xl touch-pan-y"
          >
            <LiquidGlass
              variant="panel"
              tone="light"
              className="bag-panel w-full h-full flex flex-col md:rounded-l-3xl overflow-hidden"
            >
            <div className="flex items-center justify-between px-5 md:px-6 pt-[calc(1.25rem+env(safe-area-inset-top,0px))] pb-5">
              <h2 className="display-heading text-3xl text-espresso">Tu bolsa</h2>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Cerrar bolsa"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-[#121212] hover:bg-[#EAE4DC] transition-[transform,background-color] duration-100 ease-out active:scale-[0.94] cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.6} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y px-5 md:px-6 py-2">
              {cart.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="font-serif text-2xl text-espresso mb-6">Tu bolsa está vacía</p>
                  <Link to="/coleccion#catalogo" onClick={() => setCartOpen(false)}
                    className="glass-ink inline-flex items-center gap-3 min-h-12 rounded-full px-6 text-sm">
                    Ver colección <ArrowUpRight aria-hidden size={16} />
                  </Link>
                </div>
              ) : (
                <div className="space-y-6 pb-4">
                  {cart.map(({ product, quantity }, index) => {
                    const lineTotal =
                      quantity *
                      (priceMode === 'transfer' ? product.transferPrice : product.listPrice);
                    return (
                      <div key={product.id} className="flex gap-4 items-start">
                        <img
                          draggable={false} src={product.studioImage}
                          alt={product.name}
                          width={90} height={115} className="w-[23%] aspect-[4/5] object-cover rounded-lg bg-[#EAE4DC] shrink-0"
                        />

                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-[#5A5550]">
                            {product.brand}
                          </p>
                          <h3 className="font-serif text-xl leading-tight text-[#121212] mt-0.5">
                            {product.name}
                          </h3>
                          <p
                            className={`tabular-nums text-sm font-medium mt-1 ${
                              priceMode === 'transfer' ? 'text-accent-burgundy' : 'text-[#121212]'
                            }`}
                          >
                            {formatArs(lineTotal)}
                          </p>

                          <div className="flex items-center justify-between mt-3">
                            <div className="inline-flex items-center liquid-glass rounded-full p-0.5">
                              <button
                                type="button"
                                data-cart-decrement
                                onClick={() => {
                                  if (quantity === 1) focusAfterRemoval(index);
                                  updateQuantity(product.id, -1);
                                }}
                                aria-label={`Quitar una unidad de ${product.name}`}
                                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-[#121212] hover:text-[#D90429] transition-transform duration-100 ease-out active:scale-[0.9] cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" strokeWidth={1.8} />
                              </button>
                              <span className="tabular-nums px-2 text-sm font-medium text-ink" aria-live="polite">
                                <span key={quantity} className="bag-value">{quantity}</span>
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(product.id, 1)}
                                aria-label={`Agregar una unidad de ${product.name}`}
                                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-[#121212] hover:text-[#D90429] transition-transform duration-100 ease-out active:scale-[0.9] cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" strokeWidth={1.8} />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                focusAfterRemoval(index);
                                removeItem(product.id);
                              }}
                              aria-label={`Eliminar ${product.name}`}
                              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-[#5A5550] hover:text-[#D90429] transition-[transform,color] duration-100 ease-out active:scale-[0.92] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" strokeWidth={1.6} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  <div className="pt-2">
                    <p className="text-sm font-semibold text-espresso mb-3">
                      Método de pago
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        aria-pressed={priceMode === 'transfer'}
                        onClick={() => setPriceMode('transfer')}
                        className={`min-h-[44px] px-3 py-2 rounded-full text-xs text-center transition-[transform,color,background-color] duration-100 ease-out active:scale-[0.97] cursor-pointer ${
                          priceMode === 'transfer'
                            ? 'bg-accent-burgundy text-canvas font-semibold'
                            : 'liquid-glass text-ink'
                        }`}
                      >
                        Transferencia
                      </button>

                      <button
                        type="button"
                        aria-pressed={priceMode === 'list'}
                        onClick={() => setPriceMode('list')}
                        className={`min-h-[44px] px-3 py-2 rounded-full text-xs text-center transition-[transform,color,background-color] duration-100 ease-out active:scale-[0.97] cursor-pointer ${
                          priceMode === 'list'
                            ? 'bg-[#121212] text-[#F6F4EF] font-medium'
                            : 'liquid-glass text-ink'
                        }`}
                      >
                        3 cuotas sin interés
                      </button>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-espresso mb-3">
                      Entrega o punto de retiro
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {DELIVERY_OPTIONS.map((option) => {
                        const selected = delivery === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => setDelivery(option)}
                            className={`min-h-[44px] px-2 py-1.5 rounded-full text-xs transition-[transform,color,background-color] duration-100 ease-out active:scale-[0.97] cursor-pointer ${
                              selected
                                ? 'bg-[#121212] text-[#F6F4EF] font-medium'
                                : 'liquid-glass text-ink'
                            }`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="px-5 md:px-6 pt-5 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] bg-white/35 space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      className={`text-sm font-medium ${
                        priceMode === 'transfer' ? 'text-accent-burgundy' : 'text-[#121212]'
                      }`}
                    >
                      {priceMode === 'transfer'
                        ? 'Total por transferencia'
                        : 'Total en 3 cuotas sin interés'}
                    </span>
                    <span
                      className={`tabular-nums text-xl font-semibold ${
                        priceMode === 'transfer' ? 'text-accent-burgundy' : 'text-[#121212]'
                      }`}
                    >
                      <span key={activeTotal} className="bag-value">{formatArs(activeTotal)}</span>
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between gap-2 text-xs text-[#5A5550]">
                    {priceMode === 'transfer' ? (
                      <>
                        <span className="tabular-nums font-medium text-accent-burgundy">
                          Ahorrás {formatArs(transferSavings)}
                        </span>
                        <span className="tabular-nums text-[#5A5550]">
                          Lista {formatArs(listSubtotal)}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="tabular-nums">
                          3 cuotas sin interés de {formatArs(installmentAmount)}
                        </span>
                        <span className="tabular-nums font-medium text-accent-burgundy">
                          {formatArs(transferSubtotal)} transf.
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <a
                  href={whatsappCheckoutHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 text-center px-3 py-3.5 rounded-full glass-ink text-[13px] font-medium tracking-[0.04em] hover:bg-[#D90429] transition-[transform,color,background-color] duration-100 ease-out active:scale-[0.97]"
                >
                  <span>Finalizar pedido por WhatsApp</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                </a>
              </div>
            )}
            </LiquidGlass>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
