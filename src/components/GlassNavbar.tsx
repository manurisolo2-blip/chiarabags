import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { preloadRoute } from '../lib/routePreload';
import { FLUID_SPRING_SNAPPY } from '../utils/fluidPhysics';
import { ChLogo } from './ChLogo';
import { LiquidGlass } from './ui/liquid-glass';

const MOBILE_LINKS = [
  { label: 'Inicio', to: '/' },
  { label: 'Colección', to: '/coleccion' },
  { label: 'Sobre CH', to: '/sobre-ch' },
  { label: 'Retiros', to: '/retiros' },
  { label: 'Pedido Especial', to: '/retiros#pedido-especial' },
];

export function GlassNavbar() {
  const prefersReduced = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    const closeOutside = (event: Event) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setMobileOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMobileOpen(false);
      menuTrigger.current?.focus();
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
      document.removeEventListener('keydown', escape);
    };
  }, [mobileOpen]);

  const { cartCount, setSearchOpen, setCartOpen } = useStore();

  return (
    <header ref={header} className="fixed top-[calc(0.75rem+env(safe-area-inset-top,0px))] md:top-5 inset-x-0 z-50 flex flex-col items-center px-4 md:px-10 lg:px-12 pointer-events-none">
      <LiquidGlass
        as="nav"
        variant="pill"
        tone="light"
        aria-label="Navegación principal"
        className="pointer-events-auto store-nav w-full max-w-[1376px] rounded-full px-3.5 md:px-8 py-1.5 md:py-2 grid grid-cols-[1fr_auto_1fr] items-center gap-2"
      >
        {/* Left zone: Colección & Sobre CH on desktop, menu toggle on mobile */}
        <div className="justify-self-start flex items-center">
          <button
            type="button"
            ref={menuTrigger}
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileOpen}
            className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-[#121212] hover:bg-[#121212]/5 transition-[transform,background-color] duration-100 ease-out active:scale-[0.94] cursor-pointer"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" strokeWidth={1.6} />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={1.6} />
            )}
          </button>

          <ul className="hidden md:flex items-center gap-7 lg:gap-9">
            <li>
              <NavLink
                to="/coleccion"
                onMouseEnter={() => preloadRoute('/coleccion')}
                onFocus={() => preloadRoute('/coleccion')}
                className={({ isActive }) =>
                  `editorial-link inline-flex items-center min-h-[44px] text-sm font-medium tracking-[0.02em] transition-colors whitespace-nowrap ${
                    isActive ? 'text-[#96223A]' : 'text-[#121212] hover:text-[#96223A]'
                  }`
                }
              >
                Colección
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/sobre-ch"
                onMouseEnter={() => preloadRoute('/sobre-ch')}
                onFocus={() => preloadRoute('/sobre-ch')}
                className={({ isActive }) =>
                  `editorial-link inline-flex items-center min-h-[44px] text-sm font-medium tracking-[0.02em] transition-colors whitespace-nowrap ${
                    isActive ? 'text-[#96223A]' : 'text-[#121212] hover:text-[#96223A]'
                  }`
                }
              >
                Sobre CH
              </NavLink>
            </li>
          </ul>
        </div>

        {/* Center zone: Crisp larger CH. CHIARA BAGS logo */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          aria-label="CH. Chiara Bags, ir al inicio"
          className="justify-self-center min-h-[44px] flex items-center justify-center px-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#121212] rounded-sm transition-[opacity,transform] duration-100 ease-out hover:opacity-85 active:scale-[0.97]"
        >
          <span className="hidden md:block">
            <ChLogo size="md" />
          </span>
          <span className="md:hidden scale-[1.08] origin-center">
            <ChLogo size="sm" />
          </span>
        </Link>

        {/* Right zone: Retiros + Search + Bag */}
        <div className="justify-self-end flex items-center gap-0.5 md:gap-4 lg:gap-6">
          <NavLink
            to="/retiros"
            onMouseEnter={() => preloadRoute('/retiros')}
            onFocus={() => preloadRoute('/retiros')}
            className={({ isActive }) =>
              `editorial-link hidden md:inline-flex items-center min-h-[44px] text-sm font-medium tracking-[0.02em] transition-colors whitespace-nowrap px-1 ${
                isActive ? 'text-[#96223A]' : 'text-[#121212] hover:text-[#96223A]'
              }`
            }
          >
            Retiros
          </NavLink>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              setSearchOpen(true);
            }}
            aria-label="Buscar carteras"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-[#121212] hover:text-[#96223A] hover:bg-[#121212]/5 transition-[transform,color,background-color] duration-100 ease-out active:scale-[0.94] cursor-pointer"
          >
            <Search className="size-5" strokeWidth={1.7} />
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              setCartOpen(true);
            }}
            id="navbar-cart-button"
            aria-label={`Abrir bolsa (${cartCount} ${cartCount === 1 ? 'pieza' : 'piezas'})`}
            className="relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-[#121212] hover:text-[#96223A] hover:bg-[#121212]/5 transition-[transform,color,background-color] duration-100 ease-out active:scale-[0.94] cursor-pointer"
          >
            <ShoppingBag className="size-5" strokeWidth={1.7} />
            <AnimatePresence>
              {cartCount > 0 && (
                <motion.span
                  initial={{ scale: 0.92, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.92, opacity: 0 }}
                  transition={{ type: 'spring', bounce: 0, duration: 0.25 }}
                  className="tabular-nums absolute top-1.5 right-1.5 min-w-5 h-5 px-1 rounded-full bg-[#D90429] text-[#F6F4EF] text-[10px] font-semibold flex items-center justify-center"
                >
                  {cartCount}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </LiquidGlass>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: -8, scale: 0.96 }
            }
            animate={
              prefersReduced
                ? { opacity: 1 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: -6, scale: 0.96 }
            }
            transition={prefersReduced ? { duration: 0.18 } : FLUID_SPRING_SNAPPY}
            style={{ transformOrigin: 'top left' }}
            className="pointer-events-auto md:hidden mt-2 w-full max-w-[1376px]"
          >
            <LiquidGlass variant="panel" tone="light" className="w-full rounded-3xl px-5 py-3 max-h-[calc(100dvh-6rem)] overflow-y-auto">
              <ul className="flex flex-col divide-y divide-black/10">
                {MOBILE_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onMouseEnter={() => preloadRoute(item.to)}
                      onFocus={() => preloadRoute(item.to)}
                      onClick={() => setMobileOpen(false)}
                      className="w-full min-h-[44px] flex items-center text-left text-[15px] font-medium text-[#121212] hover:text-[#96223A] transition-colors cursor-pointer"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </LiquidGlass>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
