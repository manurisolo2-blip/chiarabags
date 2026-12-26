import { useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PRODUCTS, formatArs } from '../data/products';

function searchKey(value: string) {
  return value.trim().toLowerCase().normalize('NFD').replace(/\u0301/g, '')
    .replace(/\bnegr[ao]s?\b/g, 'negro');
}

const catalog = PRODUCTS.map(product => ({
  product,
  text: searchKey([product.name, product.brand, product.category, product.colorName,
    product.material, product.capacityTag].join(' ')),
}));

const categories = Array.from(new Set(PRODUCTS.map(item => item.category))).map(category => ({
  label: category === 'Carteras & Totes' ? 'Carteras' : category,
  photo: PRODUCTS.find(item => item.category === category)?.lifestyleImage,
}));

export function SearchOverlay() {
  const navigate = useNavigate();
  const { searchOpen, setSearchOpen, priceMode } = useStore();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(-1);
  const terms = searchKey(query).split(/\s+/).filter(Boolean);
  const matches = catalog.filter(({ text }) => terms.every(term => text.includes(term)));
  const transfer = priceMode === 'transfer';

  function update(value: string) {
    setQuery(value);
    setActive(-1);
    body.current?.scrollTo(0, 0);
    input.current?.focus({ preventScroll: true });
  }

  useLayoutEffect(() => {
    const element = dialog.current;
    if (!searchOpen || !element) return;
    setQuery('');
    setActive(-1);
    element.showModal();
    body.current?.scrollTo(0, 0);
    input.current?.focus({ preventScroll: true });
    const viewport = window.visualViewport;
    const resize = () => element.style.setProperty('--visible-height', (viewport?.height ?? window.innerHeight) + 'px');
    resize();
    viewport?.addEventListener('resize', resize);
    return () => {
      viewport?.removeEventListener('resize', resize);
      element.close();
    };
  }, [searchOpen]);

  function close() {
    setSearchOpen(false);
  }

  return (
    <dialog ref={dialog} className="search-dialog" aria-label="Buscar en la colección"
      onCancel={close} onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className="search-panel liquid-glass-surface" data-lg-variant="panel">
        <div className="search-field">
          <Search size={22} strokeWidth={1.5} aria-hidden />
          <input type="search" ref={input} value={query} autoComplete="off"
            aria-label="Buscar por modelo, color o marca" placeholder="Modelo, color o marca"
            enterKeyHint="search" onChange={event => update(event.target.value)}
            onKeyDown={event => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === 'Escape') {
                event.preventDefault();
                close();
                return;
              }
              if (!terms.length || !matches.length) return;
              if (event.key === 'Enter') {
                event.preventDefault();
                navigate('/coleccion/' + matches[Math.max(0, active)].product.slug);
                close();
              } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                const count = matches.length;
                const index = event.key === 'ArrowDown' ? (active + 1) % count
                  : (active <= 0 ? count : active) - 1;
                setActive(index);
                results.current?.children[index]?.scrollIntoView({ block: 'nearest' });
              }
            }} />
          {query && <button type="button" onClick={() => update('')}>Borrar</button>}
          <button type="button" aria-label="Cerrar búsqueda" onClick={close}>
            <X aria-hidden size={22} strokeWidth={1.6} />
          </button>
        </div>

        <span className="sr-only" role="status">
          {active >= 0 && matches[active]?.product.name}
        </span>
        <div ref={body} className="search-body">
          {!terms.length ? (
            <>
              <h2>Explorá por categoría</h2>
              <div className="search-types">
                {categories.map(({ label, photo }) => (
                  <button key={label} type="button" onClick={() => update(label)}>
                    <img src={photo} alt="" width={150} height={175} />
                    {label}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="search-summary" role="status">
                <h2>{matches.length === 0 ? 'Sin resultados' :
                  matches.length === 1 ? '1 modelo' : matches.length + ' modelos'}</h2>
                {!!matches.length && <span>{transfer ? 'Por transferencia' : 'Precio de lista'}</span>}
              </div>
              {matches.length ? (
                <div className="search-items" ref={results}>
                  {matches.map(({ product }, index) => (
                    <Link key={product.slug} to={'/coleccion/' + product.slug} onClick={close}
                      data-current={active === index} onPointerEnter={() => setActive(-1)}>
                      <img src={product.studioImage} alt="" width={62} height={72} />
                      <div>
                        <strong>{product.name}</strong>
                        <span>{product.colorName}</span>
                      </div>
                      <span>{formatArs(transfer ? product.transferPrice : product.listPrice)}</span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="search-empty">Probá con otro nombre o color, como <button onClick={() => update('Nala')}>Nala</button> o <button onClick={() => update('negro')}>negro</button>.</p>
              )}
            </>
          )}
        </div>
        <Link to="/coleccion" className="search-all" onClick={close}>
          Ver toda la colección <ArrowRight aria-hidden size={17} strokeWidth={1.6} />
        </Link>
      </div>
    </dialog>
  );
}
