import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatArs } from '../data/products';
import { FLUID_SPRING_SNAPPY } from '../utils/fluidPhysics';
import { LiquidGlass } from './ui/liquid-glass';

export function CartQuickCapsule({ hidden }: { hidden: boolean }) {
  const prefersReduced = useReducedMotion();
  const { cart, priceMode, setCartOpen, stickyBuyBarActive } = useStore();
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalValue = cart.reduce(
    (sum, item) =>
      sum +
      item.quantity *
        (priceMode === 'transfer' ? item.product.transferPrice : item.product.listPrice),
    0,
  );

  return (
    <AnimatePresence>
      {totalItems > 0 && !hidden && (
        <motion.div
          initial={
            prefersReduced
              ? { opacity: 0 }
              : { opacity: 0, y: 18, scale: 0.94 }
          }
          animate={
            prefersReduced
              ? { opacity: 1 }
              : { opacity: 1, y: 0, scale: 1 }
          }
          exit={
            prefersReduced
              ? { opacity: 0 }
              : { opacity: 0, y: 14, scale: 0.94 }
          }
          transition={prefersReduced ? { duration: 0.16 } : FLUID_SPRING_SNAPPY}
          style={{ transformOrigin: 'bottom right' }}
          className={`${stickyBuyBarActive ? 'hidden lg:block ' : 'hidden md:block '}fixed bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] right-4 md:bottom-5 md:right-5 z-40`}
        >
          <LiquidGlass variant="pill" tone="light" className="rounded-full shadow-lg">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="rounded-full pl-4 pr-2 py-2 min-h-[44px] flex items-center gap-3.5 text-[#121212] hover:scale-[1.01] active:scale-[0.97] transition-transform duration-100 ease-out cursor-pointer"
            >
              <span className="relative flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" strokeWidth={1.6} />
                <span className="tabular-nums ml-1.5 text-xs font-semibold text-[#D90429]">
                  {totalItems}
                </span>
              </span>

              <span className="tabular-nums text-xs md:text-[13px] font-medium whitespace-nowrap">
                {formatArs(totalValue)}
              </span>

              <span className="px-3.5 py-1.5 rounded-full bg-[#121212] text-[#F6F4EF] text-[11px] font-medium tracking-[0.06em] uppercase whitespace-nowrap">
                Ver bolsa
              </span>
            </button>
          </LiquidGlass>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
