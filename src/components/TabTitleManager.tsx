import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getProductBySlug } from '../data/products';

const pages: Record<string, [string, string]> = {
  '/': [
    'Carteras y bolsos en Córdoba | Chiara Bags',
    'Elegí carteras, bandoleras, sobres y portacelulares. Retiros en Córdoba, Arroyito y Río Tercero y envíos a todo el país.',
  ],
  '/coleccion': [
    'Colección de carteras y bandoleras | Chiara Bags',
    'Compará modelos, colores y formas de pago. Mirá cada cartera en fotos de estudio y en uso.',
  ],
  '/sobre-ch': [
    'Cómo elijo cada cartera | Chiara Bags',
    'Conocé a Chiara, las marcas que elige para la tienda y los detalles que revisa en cada cartera.',
  ],
  '/retiros': [
    'Retiros, envíos y pedidos especiales | Chiara Bags',
    'Consultá los puntos de retiro en Nueva Córdoba, Arroyito y Río Tercero, los envíos a todo el país y los pedidos especiales.',
  ],
};

export function TabTitleManager() {
  const { pathname } = useLocation();
  useEffect(() => {
    const page = pages[pathname];
    const product = pathname.startsWith('/coleccion/') ? getProductBySlug(pathname.split('/')[2]) : undefined;
    document.title = page?.[0] ?? (product ? product.name + ' | Chiara Bags' : 'Modelo no encontrado | Chiara Bags');
    const description = page?.[1] ?? (product ? product.name + ' de ' + product.brand + '. ' + product.curatorialNote : pages['/coleccion'][1]);
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
  }, [pathname]);

  return null;
}
