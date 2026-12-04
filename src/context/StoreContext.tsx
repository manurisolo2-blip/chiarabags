import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { CartItem, DeliveryOption, PRODUCTS, PriceMode, Product } from '../data/products';
import { triggerHaptic } from '../utils/fluidPhysics';

const STORAGE_CART_KEY = 'chiara:cart:v1';
const STORAGE_PRICE_MODE_KEY = 'chiara:priceMode:v1';
const STORAGE_DELIVERY_KEY = 'chiara:delivery:v1';

const VALID_DELIVERIES: readonly DeliveryOption[] = [
  'Retiro Nueva Córdoba',
  'Retiro Arroyito',
  'Retiro Río Tercero',
  'Envío a coordinar',
];

function readInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const items: CartItem[] = [];
    for (const entry of parsed) {
      if (!entry || typeof entry !== 'object') continue;
      const id = (entry as { id?: unknown }).id;
      const qty = (entry as { qty?: unknown }).qty;
      if (typeof id !== 'string' || typeof qty !== 'number') continue;
      const product = PRODUCTS.find((p) => p.id === id);
      const quantity = Math.floor(qty);
      if (product && quantity >= 1 && quantity <= 99) {
        items.push({ product, quantity });
      }
    }
    return items;
  } catch {
    return [];
  }
}

function readInitialPriceMode(): PriceMode {
  try {
    const raw = window.localStorage.getItem(STORAGE_PRICE_MODE_KEY);
    return raw === 'list' || raw === 'transfer' ? raw : 'transfer';
  } catch {
    return 'transfer';
  }
}

function readInitialDelivery(): DeliveryOption {
  try {
    const raw = window.localStorage.getItem(STORAGE_DELIVERY_KEY) as DeliveryOption | null;
    return raw && VALID_DELIVERIES.includes(raw) ? raw : 'Retiro Nueva Córdoba';
  } catch {
    return 'Retiro Nueva Córdoba';
  }
}

interface StoreContextValue {
  priceMode: PriceMode;
  setPriceMode: (mode: PriceMode) => void;
  delivery: DeliveryOption;
  setDelivery: (option: DeliveryOption) => void;
  cart: CartItem[];
  cartCount: number;
  addToCart: (product: Product) => void;
  updateQuantity: (productId: string, delta: number) => void;
  removeItem: (productId: string) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  stickyBuyBarActive: boolean;
  setStickyBuyBarActive: (active: boolean) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [priceMode, setPriceModeState] = useState<PriceMode>(readInitialPriceMode);
  const [delivery, setDeliveryState] = useState<DeliveryOption>(readInitialDelivery);
  const [cart, setCart] = useState<CartItem[]>(readInitialCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [stickyBuyBarActive, setStickyBuyBarActive] = useState(false);

  useEffect(() => {
    try {
      const compact = cart.map((item) => ({ id: item.product.id, qty: item.quantity }));
      window.localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(compact));
    } catch {
      // Ignore storage quota or private mode failures
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PRICE_MODE_KEY, priceMode);
    } catch {
      // Ignore storage quota or private mode failures
    }
  }, [priceMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_DELIVERY_KEY, delivery);
    } catch {
      // Ignore storage quota or private mode failures
    }
  }, [delivery]);

  const setPriceMode = useCallback((mode: PriceMode) => {
    setPriceModeState((prev) => {
      if (prev !== mode) triggerHaptic(8);
      return mode;
    });
  }, []);

  const setDelivery = useCallback((option: DeliveryOption) => {
    setDeliveryState(option);
  }, []);

  const addToCart = useCallback((product: Product) => {
    triggerHaptic(8);
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: Math.min(99, item.quantity + 1) }
            : item,
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  }, []);

  const updateQuantity = useCallback((productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: Math.min(99, item.quantity + delta) }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    triggerHaptic(8);
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        priceMode,
        setPriceMode,
        delivery,
        setDelivery,
        cart,
        cartCount,
        addToCart,
        updateQuantity,
        removeItem,
        cartOpen,
        setCartOpen,
        searchOpen,
        setSearchOpen,
        stickyBuyBarActive,
        setStickyBuyBarActive,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
