import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ChiaraBagRail } from '../components/ChiaraBagRail';
import { LookbookGrid } from '../components/LookbookGrid';
import { useStore } from '../context/StoreContext';
import { ArrowUpRight } from 'lucide-react';
import { CATEGORIES, type Category } from '../data/products';

export function ColeccionPage() {
  const gridOnly = useLocation().hash === '#catalogo';
  const Heading = gridOnly ? 'h1' : 'h2';
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const activeCategory = CATEGORIES.find((category) => category === searchParams.get('categoria')) ?? 'Todas';

  const setActiveCategory = (category: Category) => {
    const next = new URLSearchParams(searchParams);
    if (category === 'Todas') next.delete('categoria');
    else next.set('categoria', category);
    navigate({ search: next.toString(), hash: '#catalogo' }, { replace: true });
  };

  const { priceMode, setPriceMode } = useStore();

  return (
    <div className="w-full bg-[#F6F4EF]">
      {!gridOnly && <ChiaraBagRail />}
      <header id="catalogo" className={`mx-auto max-w-[100rem] px-4 md:px-10 lg:px-12 mb-5 md:mb-7 flex items-center justify-between gap-3 ${gridOnly ? 'pt-24 md:pt-32' : 'pt-8'}`}>
        <Heading className="display-heading text-4xl md:text-5xl lg:text-6xl text-espresso">
          {gridOnly ? 'Colección' : 'Catálogo'}
        </Heading>
        {gridOnly && (
          <Link to="/coleccion" className="editorial-link inline-flex items-center gap-1.5 min-h-11 text-sm text-ink-muted">
            Ver barral <ArrowUpRight aria-hidden size={16} />
          </Link>
        )}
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
