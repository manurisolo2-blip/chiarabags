import { useNavigate } from 'react-router-dom';
import { PendulumWipeHero, type WipeLink } from '@/components/ui/pendulum-wipe-hero';
import { useStore } from '../context/StoreContext';
import { preloadRoute } from '../lib/routePreload';

const HERO_LINKS: WipeLink[] = [
  { label: 'Colección', href: '/coleccion' },
  { label: 'Sobre CH', href: '/sobre-ch' },
  { label: 'Retiros', href: '/retiros' },
  { label: 'Pedido Especial', href: '/retiros#pedido-especial' },
];

const HERO_QUESTIONS = ['¿NO ENTRA\nNADA?', '¿SIEMPRE LA\nMISMA?', '¿SALIDA\nHOY?'];

const HERO_ANSWERS = ['RESUELTO.', 'CAMBIÁ\nEL LOOK.', 'LISTA PARA\nSALIR.'];

export function ChiaraPendulumHero({ paused = false }: { paused?: boolean }) {
  const navigate = useNavigate();
  const { cartCount, setCartOpen, setSearchOpen } = useStore();

  const handleNavigate = (href: string) => {
    preloadRoute(href);
    navigate(href);
  };

  return (
    <PendulumWipeHero
      height="100svh"
      brand="CH. CHIARA"
      brandHref="/"
      links={HERO_LINKS}
      questions={HERO_QUESTIONS}
      answers={HERO_ANSWERS}
      tagline="Carteras curadas en Córdoba · 15% OFF transferencia o 3 cuotas sin interés."
      ctaLabel="Explorar colección"
      ctaHref="/coleccion"
      bagCount={cartCount}
      onBag={() => setCartOpen(true)}
      onSearch={() => setSearchOpen(true)}
      onNavigate={handleNavigate}
      onLinkPrefetch={preloadRoute}
      autoplay
      paused={paused}
    />
  );
}
