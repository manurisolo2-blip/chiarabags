import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'CH. Chiara Bags — Carteras & marroquinería',
  '/coleccion': 'Colección actual — CH. Chiara Bags',
  '/sobre-ch': 'Sobre CH — Curaduría en primera persona | CH. Chiara Bags',
  '/retiros': 'Retiros en Córdoba & Pedido Especial — CH. Chiara Bags',
};

export function TabTitleManager() {
  const { pathname } = useLocation();
  const { cartCount } = useStore();
  const cartCountRef = useRef(cartCount);
  const lastVisibleTitleRef = useRef<string>(ROUTE_TITLES['/']);

  useEffect(() => {
    cartCountRef.current = cartCount;
  }, [cartCount]);

  useEffect(() => {
    const nextTitle = ROUTE_TITLES[pathname];
    if (nextTitle) {
      document.title = nextTitle;
      lastVisibleTitleRef.current = nextTitle;
    }
  }, [pathname]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (!document.title.includes('Tu bolsa te espera')) {
          lastVisibleTitleRef.current = document.title;
        }
        if (cartCountRef.current > 0) {
          document.title = `(${cartCountRef.current}) Tu bolsa te espera · CH. Chiara Bags`;
        }
      } else if (lastVisibleTitleRef.current) {
        document.title = lastVisibleTitleRef.current;
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  return null;
}
