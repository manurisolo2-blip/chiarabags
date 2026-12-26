import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { CollectionCover } from '../components/CollectionCover';
import sobreChiara1Img from '../assets/images/lifestyle/sobre-chiara-2.webp';
import { BRAND_INFO, PRODUCTS, type Category } from '../data/products';

const homeCategories = [
  { label: 'Carteras y bolsos', category: 'Carteras & Totes', slug: 'bolso-adele-negro' },
  { label: 'Bandoleras', category: 'Bandoleras', slug: 'bandolera-tuner' },
  { label: 'Sobres', category: 'Sobres', slug: 'sobre-felipa-nude' },
  { label: 'Portacelulares', category: 'Portacelulares', slug: 'portacelular-mare-xl-natural' },
] satisfies { label: string; category: Category; slug: string }[];

export function HomePage() {
  return (
    <div className="bg-canvas">
      <CollectionCover />
      <nav aria-labelledby="home-categories" className="category-gallery">
        <h2 id="home-categories" className="display-heading">Elegí por categoría</h2>
        <ul>
          {homeCategories.map(({ label, category, slug }) => (
            <li key={category}>
              <Link to={`/coleccion?categoria=${encodeURIComponent(category)}#catalogo`}>
                <img src={PRODUCTS.find(item => item.slug === slug)?.lifestyleImage}
                  alt="" width={750} height={1000} loading="lazy" />
                <span>
                  {label} <ArrowUpRight aria-hidden size={17} strokeWidth={1.7} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section
        aria-label="Sobre Chiara"
        className="w-full px-5 md:px-10 lg:px-12 py-12 md:py-20 bg-[#EAE4DC]/45"
      >
        <div className="mx-auto max-w-[82rem] grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-16 items-center">
          <div className="relative lg:col-span-6 bg-[#EAE4DC] aspect-[4/3] overflow-hidden">
            <img
              src={sobreChiara1Img}
              alt="Detalle de una cartera color suela junto a la ventana"
              width={750}
              height={1000}
              className="w-full h-full object-cover"
              loading="lazy"
              decoding="async"
            />
          </div>

          <div className="lg:col-span-6 flex flex-col items-start">
            <h2 className="display-heading text-4xl sm:text-5xl leading-[1.1] font-semibold text-[#121212] mb-3">
              Soy Chiara
            </h2>

            <p className="text-base text-[#5A5550] leading-normal max-w-[51ch] mb-7">
              {BRAND_INFO.manifestoParagraphs[0]}
            </p>

            <div className="flex flex-wrap items-center gap-5">
              <Link
                to="/sobre-ch"
                className="min-h-[44px] inline-flex items-center gap-2.5 whitespace-nowrap px-7 py-3 rounded-full glass-ink text-[13px] font-medium tracking-[0.04em] hover:bg-[#D90429] transition-colors active:scale-[0.97]"
              >
                <span>Conocé mi historia</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" strokeWidth={1.6} />
              </Link>

              <Link
                to="/retiros"
                className="editorial-link min-h-[44px] inline-flex items-center text-[13px] font-medium text-[#121212] hover:text-[#D90429] transition-colors"
              >
                Retiros y envíos
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section className="delivery-notes" aria-label="Retiros, envíos y pagos">
        <h2 className="display-heading">Cómo recibir tu cartera</h2>
        <div>
          <p>Podés retirar tu pedido en Nueva Córdoba o coordinar la entrega sin cargo en Arroyito y Río Tercero. También hacemos envíos con seguimiento a todo el país.</p>
          <p>Tenés 15% de descuento por transferencia o 3 cuotas sin interés.</p>
          <Link to="/retiros" className="editorial-link">
            Ver opciones de entrega <ArrowUpRight aria-hidden size={17} />
          </Link>
        </div>
      </section>
    </div>
  );
}
