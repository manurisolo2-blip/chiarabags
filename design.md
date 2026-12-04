# Design System — CH. Chiara Bags

Fuente de verdad visual y técnica para toda modificación en el repositorio.

## 1. Sistema Cromático
| Rol semántico | Token CSS | HEX | Uso |
| :--- | :--- | :--- | :--- |
| Lienzo principal | `--bg-canvas` / `--background` | `#F6F4EF` | Fondo Marfil Hueso continuo de todas las vistas |
| Superficie sólida / producto | `--bg-surface` / `--card` | `#EAE4DC` | Contenedores de fotos de estudio, tarjetas sin bordes, bloque de retiros |
| Superficie editorial oscura | `--bg-editorial-dark` | `#261A17` | Bloque Pedido Especial y Footer Espresso |
| Tinta primaria | `--ink-primary` / `--foreground` | `#121212` | Titulares, texto principal, CTAs primarios |
| Tinta secundaria | `--ink-secondary` / `--muted-foreground` | `#5A5550` | Etiquetas de marca, notas secundarias |
| Acento eléctrico | `--accent-electric` / `--ring` | `#D90429` | Badge `15% OFF`, hang-tags del riel, estado hover activo, switch transferencia |
| Acento eléctrico AA (texto) | `--accent-electric-deep` | `#B80322` | Eyebrows y precios en texto sobre `#F6F4EF` / `#EAE4DC` |
| Rubor sutil | `--accent-blush` | `#E6D3CE` | Selección de texto, hover suave de chips |

## 2. Tipografía y Reglas Anti-Slop
- **Display:** `Bodoni Moda` (`--font-display`, `.display-heading`), siempre vertical (`font-style: normal`), sin cursivas artificiales en titulares, con `letter-spacing: -0.025em` y `line-height: 0.96`.
- **Cuerpo / UI:** `Plus Jakarta Sans` (`--font-sans`). Precios siempre con `.tabular-nums`.
- **Prohibiciones:** Sin violetas (`#6366F1`), sin gradient blobs difusos, sin tarjetas con borde ni sombra suave genérica, sin numeración de diapositiva (`01 /`), sin emojis como iconos UI (solo Lucide icons o SVG a medida), y copia honesta sin métricas inventadas ni formularios falsos.

## 3. Física, Movimiento y Móvil Nativo
- **Curvas (`tokens.css` y `fluidPhysics.ts`):** `--ease-out` (`cubic-bezier(0.23, 1, 0.32, 1)`), `--ease-drawer` (`cubic-bezier(0.32, 0.72, 0, 1)`), resortes críticamente amortiguados (`bounce: 0`) por defecto y `bounce: 0.18` con proyección exponencial de momentum para gestos arrastrables.
- **Presupuesto 120Hz:** Animar solo `transform` y `opacity`. Sin `setState` dentro de handlers de scroll o `pointermove`.
- **Móvil Nativo:** `viewport-fit=cover`, `overscroll-behavior-y: none`, `-webkit-tap-highlight-color: transparent`, inputs `>= 16px` en móvil, áreas táctiles `>= 44×44px`, `env(safe-area-inset-bottom)` en barras fijas y drawers, y efectos hover encapsulados en `@media (hover: hover) and (pointer: fine)`.

## 4. Archivos Protegidos
No modificar sin aprobación explícita del usuario:
- `src/components/Preloader.tsx`
- `src/components/ui/liquid-glass-logo-reveal.tsx`
