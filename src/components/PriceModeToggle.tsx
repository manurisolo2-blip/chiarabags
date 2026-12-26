import { motion } from 'framer-motion';
import { PriceMode } from '../data/products';
import { FLUID_SPRING_SNAPPY } from '../utils/fluidPhysics';
import { LiquidGlass } from './ui/liquid-glass';

interface PriceModeToggleProps {
  priceMode: PriceMode;
  onChange: (mode: PriceMode) => void;
}

export function PriceModeToggle({ priceMode, onChange }: PriceModeToggleProps) {
  return (
    <LiquidGlass
      role="group"
      aria-label="Modo de visualización de precio"
      variant="pill"
      tone="light"
      className="w-full sm:w-auto grid grid-cols-2 lg:inline-flex items-center rounded-full p-1"
    >
      <button
        type="button"
        onClick={() => onChange('list')}
        aria-pressed={priceMode === 'list'}
        className={`relative min-h-[44px] flex items-center justify-center px-1.5 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-xs leading-[1.2] text-center whitespace-normal lg:whitespace-nowrap transition-[color,transform] duration-100 ease-out active:scale-[0.98] cursor-pointer ${
          priceMode === 'list' ? 'text-[#F6F4EF] font-medium' : 'text-[#5A5550] hover:text-[#121212]'
        }`}
      >
        {priceMode === 'list' && (
          <motion.span
            layoutId="global-price-pill"
            transition={FLUID_SPRING_SNAPPY}
            className="absolute inset-0 rounded-full bg-[#121212]"
          />
        )}
        <span className="relative z-10">3 cuotas sin interés</span>
      </button>

      <button
        type="button"
        onClick={() => onChange('transfer')}
        aria-pressed={priceMode === 'transfer'}
        className={`relative min-h-[44px] flex items-center justify-center px-1.5 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-xs leading-[1.2] text-center whitespace-normal lg:whitespace-nowrap transition-[color,transform] duration-100 ease-out active:scale-[0.98] cursor-pointer ${
          priceMode === 'transfer'
            ? 'text-[#F6F4EF] font-semibold'
            : 'text-accent-burgundy hover:text-[#121212]'
        }`}
      >
        {priceMode === 'transfer' && (
          <motion.span
            layoutId="global-price-pill"
            transition={FLUID_SPRING_SNAPPY}
            className="absolute inset-0 rounded-full bg-accent-burgundy"
          />
        )}
        <span className="relative z-10">Transferencia 15% off</span>
      </button>
    </LiquidGlass>
  );
}
