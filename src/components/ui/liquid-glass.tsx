import * as React from 'react';
import { cn } from '@/lib/utils';

export type LiquidGlassTag = 'div' | 'nav' | 'aside' | 'section' | 'header' | 'span';

export interface LiquidGlassProps extends React.HTMLAttributes<HTMLElement> {
  as?: LiquidGlassTag;
  variant?: 'pill' | 'panel' | 'subtle';
  tone?: 'light' | 'dark';
}

export const LiquidGlass = React.forwardRef<HTMLElement, LiquidGlassProps>(
  function LiquidGlass(
    {
      as = 'div',
      variant = 'panel',
      tone = 'light',
      className,
      children,
      ...rest
    },
    forwardedRef,
  ) {
    const Component = as as React.ElementType;

    return (
      <Component
        ref={forwardedRef}
        data-lg-variant={variant}
        data-lg-tone={tone}
        className={cn('relative isolate liquid-glass-surface', className)}
        {...rest}
      >
        <span
          aria-hidden="true"
          className="lg-optics pointer-events-none absolute inset-0 -z-10 rounded-[inherit] overflow-hidden"
        >
          <span className="lg-refract" />
          <span className="lg-sheen" />
          <span className="lg-rim" />
        </span>
        {children}
      </Component>
    );
  },
);
