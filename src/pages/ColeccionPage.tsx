import { useSearchParams } from 'react-router-dom';
import { ChiaraBagRail } from '../components/ChiaraBagRail';
import { LookbookGrid } from '../components/LookbookGrid';
import { useStore } from '../context/StoreContext';
import { CATEGORIES, type Category, PRODUCTS } from '../data/products';

export function ColeccionPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = CATEGORIES.find((category) => category === searchParams.get('categoria')) ?? 'Todas';

  const setActiveCategory = (category: Category) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      if (category === 'Todas') next.delete('categoria');
      else next.set('categoria', category);
      return next;
    }, { replace: true });
  };

  const { priceMode, setPriceMode } = useStore();

  return (
    <div className="w-full bg-[#F6F4EF]">
      <ChiaraBagRail />

      <header id="catalogo" className="scroll-mt-24 w-full px-6 md:px-10 lg:px-12 pt-12 md:pt-16 mb-10 md:mb-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#B80322] mb-3">
            Catálogo curado · {PRODUCTS.length} piezas disponibles
          </p>
          <h2 className="display-heading text-4xl sm:text-5xl md:text-6xl font-semibold text-[#121212]">
            Colección actual
          </h2>
        </div>

        <p className="text-sm md:text-[15px] text-[#5A5550] max-w-md leading-relaxed">
          Alterná entre Precio Lista en 3 cuotas sin interés o 15% OFF abonando por transferencia.
          Cada pieza muestra su silueta completa sobre arena y detalle al pasar el cursor.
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
