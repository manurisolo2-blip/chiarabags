import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ChiaraBagRail } from '../components/ChiaraBagRail';
import { LookbookGrid } from '../components/LookbookGrid';
import { useStore } from '../context/StoreContext';
import { CATEGORIES, type Category, PRODUCTS } from '../data/products';

export function ColeccionPage() {
  const gridOnly = useLocation().hash === '#catalogo';
  const Heading = gridOnly ? 'h1' : 'h2';
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const activeCategory = CATEGORIES.find((category) => category === searchParams.get('categoria')) ?? 'Todas';

  const count = activeCategory === 'Todas'
    ? PRODUCTS.length
    : PRODUCTS.filter((item) => item.category === activeCategory).length;

  const setActiveCategory = (category: Category) => {
    const next = new URLSearchParams(searchParams);
    if (category === 'Todas') next.delete('categoria');
    else next.set('categoria', category);
    navigate({ search: next.toString(), hash: '#catalogo' }, { replace: true });
  };

  const { priceMode, setPriceMode } = useStore();

  return (
    <div className="w-full bg-[#F6F4EF]">
      {gridOnly ? (
        <div className="pt-20 md:pt-24 px-4 md:px-10 lg:px-12">
          <Link to="/coleccion" className="inline-flex items-center min-h-11 text-sm text-[#514942] underline underline-offset-4">
            Ver barral interactivo
          </Link>
        </div>
      ) : <ChiaraBagRail />}

      <header id="catalogo" className="scroll-mt-36 mx-auto max-w-[100rem] w-full px-4 md:px-10 lg:px-12 pt-3 md:pt-8 mb-5 md:mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-2 lg:gap-6">
        <div className="max-w-2xl">
          <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-accent-burgundy mb-2">
            {count} {count === 1 ? 'pieza' : 'piezas'}
          </p>
          <Heading className="display-heading text-4xl sm:text-5xl md:text-6xl font-medium text-[#121212]">
            {activeCategory === 'Todas' ? 'Todas las piezas' : activeCategory}
          </Heading>
        </div>

        <p className="text-sm md:text-[15px] text-[#5A5550] max-w-md leading-relaxed">
          3 cuotas sin interés o 15% de descuento por transferencia.
        </p>
      </header>

      <LookbookGrid
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        priceMode={priceMode}
        onPriceModeChange={setPriceMode}
      />
    </div>
  );
}
