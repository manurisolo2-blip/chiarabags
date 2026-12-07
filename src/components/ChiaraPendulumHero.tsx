import { useNavigate } from 'react-router-dom';
import { PendulumWipeHero } from '@/components/ui/pendulum-wipe-hero';
import { preloadRoute } from '../lib/routePreload';

const HERO_QUESTIONS = ['¿NO ENTRA\nNADA?', '¿SIEMPRE LA\nMISMA?', '¿SALIDA\nHOY?'];

const HERO_ANSWERS = ['RESUELTO.', 'CAMBIÁ\nEL LOOK.', 'LISTA PARA\nSALIR.'];

export function ChiaraPendulumHero({ paused = false }: { paused?: boolean }) {
  const navigate = useNavigate();

  const handleNavigate = (href: string) => {
    preloadRoute(href);
    navigate(href);
  };

  return (
    <PendulumWipeHero
      height="100svh"
      hideHeader
      questions={HERO_QUESTIONS}
      answers={HERO_ANSWERS}
      tagline="Carteras curadas en Córdoba · 15% OFF transferencia o 3 cuotas sin interés."
      ctaLabel="Explorar colección"
      ctaHref="/coleccion"
      onNavigate={handleNavigate}
      onLinkPrefetch={preloadRoute}
      autoplay
      paused={paused}
    />
  );
}
