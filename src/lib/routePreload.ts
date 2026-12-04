export const loadColeccionPage = () => import('../pages/ColeccionPage');
export const loadProductDetailPage = () => import('../pages/ProductDetailPage');
export const loadSobreChPage = () => import('../pages/SobreChPage');
export const loadRetirosPage = () => import('../pages/RetirosPage');
export const loadCartDrawer = () => import('../components/CartDrawer');
export const loadSearchOverlay = () => import('../components/SearchOverlay');

const prefetched = new Set<string>();

export function preloadRoute(to: string): void {
  const path = to.split('#')[0];
  if (prefetched.has(path)) return;
  prefetched.add(path);

  if (path.startsWith('/coleccion/')) {
    void loadProductDetailPage();
  } else if (path === '/coleccion') {
    void loadColeccionPage();
  } else if (path === '/sobre-ch') {
    void loadSobreChPage();
  } else if (path === '/retiros') {
    void loadRetirosPage();
  }
}
