import { GlassOptics } from '../components/ui/GlassOptics';
import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { CartQuickCapsule } from '../components/CartQuickCapsule';
import { FooterEspresso } from '../components/FooterEspresso';
import { GlassNavbar } from '../components/GlassNavbar';
import { TabTitleManager } from '../components/TabTitleManager';
import { StoreProvider, useStore } from '../context/StoreContext';
import {
  loadCartDrawer,
  loadColeccionPage,
  loadProductDetailPage,
  loadRetirosPage,
  loadSearchOverlay,
  loadSobreChPage,
} from '../lib/routePreload';
import { scrollToSection } from '../lib/utils';
import { HomePage } from '../pages/HomePage';

const ColeccionPage = lazy(() =>
  loadColeccionPage().then((m) => ({ default: m.ColeccionPage })),
);
const ProductDetailPage = lazy(() =>
  loadProductDetailPage().then((m) => ({ default: m.ProductDetailPage })),
);
const SobreChPage = lazy(() =>
  loadSobreChPage().then((m) => ({ default: m.SobreChPage })),
);
const RetirosPage = lazy(() =>
  loadRetirosPage().then((m) => ({ default: m.RetirosPage })),
);
const CartDrawer = lazy(() =>
  loadCartDrawer().then((m) => ({ default: m.CartDrawer })),
);
const SearchOverlay = lazy(() =>
  loadSearchOverlay().then((m) => ({ default: m.SearchOverlay })),
);

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1);
      let cancelled = false;
      let timerId = 0;
      const deadline = performance.now() + 1500;

      const tryScroll = () => {
        if (cancelled) return;
        const el = document.getElementById(targetId);
        if (el) {
          scrollToSection(targetId);
          return;
        }
        if (performance.now() < deadline) {
          timerId = window.setTimeout(tryScroll, 50);
        }
      };

      timerId = window.setTimeout(tryScroll, 60);
      return () => {
        cancelled = true;
        window.clearTimeout(timerId);
      };
    }

    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}

function AnimatedRoutes() {
  const location = useLocation();
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      key={location.pathname}
      initial={prefersReduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16, ease: 'easeOut' }}
    >
      <Suspense fallback={<div className="min-h-[70vh] bg-[#F6F4EF]" />}>
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/coleccion" element={<ColeccionPage />} />
          <Route path="/coleccion/:slug" element={<ProductDetailPage />} />
          <Route path="/sobre-ch" element={<SobreChPage />} />
          <Route path="/retiros" element={<RetirosPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </motion.div>
  );
}

function AppShell() {
  const { cartOpen, searchOpen } = useStore();
  const hasOverlayOpen = cartOpen || searchOpen;

  useEffect(() => {
    if (!hasOverlayOpen) return;
    const root = document.documentElement;
    const previous = root.style.overflowY;
    root.style.overflowY = 'hidden';
    return () => { root.style.overflowY = previous; };
  }, [hasOverlayOpen]);

  return (
    <>
      <GlassOptics />
      <ScrollManager />
      <TabTitleManager />
      <GlassNavbar />
      <main className="w-full min-h-svh bg-[#F6F4EF]">
        <AnimatedRoutes />
      </main>

      <FooterEspresso />
      <CartQuickCapsule hidden={hasOverlayOpen} />
      <Suspense fallback={null}>
        <CartDrawer />
        <SearchOverlay />
      </Suspense>
    </>
  );
}

export function Page() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <StoreProvider>
          <AppShell />
        </StoreProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default Page;
