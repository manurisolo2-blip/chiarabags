import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { BRAND_INFO, buildWhatsAppLink } from '../data/products';
import { ChLogo } from './ChLogo';

export function FooterEspresso() {
  const alertsHref = buildWhatsAppLink(
    'Hola Chiara! Quiero sumarme a los avisos cuando ingresen modelos nuevos a CH. Chiara Bags.',
  );

  return (
    <footer className="relative z-10 w-full bg-[#261A17] text-[#F6F4EF] pt-20 pb-32 md:pb-24 px-6 md:px-10 lg:px-12">
      <div className="w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-10 mb-16 md:mb-24">
          <div className="space-y-7 max-w-2xl">
            <div className="flex items-center gap-2">
              <Link to="/" aria-label="CH. Chiara Bags Inicio" className="-ml-6 rounded-sm">
                <ChLogo tone="light" size="lg" />
              </Link>
              <svg aria-hidden="true" className="pointer-events-none text-[#E6C8A9]" width="94" height="24" viewBox="0 0 94 24">
                <path d="M0 12h57m22 0h15" stroke="currentColor" opacity=".45" />
                <path d="M68 1Q69 11 76 12Q69 13 68 23Q67 13 60 12Q67 11 68 1Z" fill="currentColor" />
              </svg>
            </div>
            <p className="display-heading text-3xl sm:text-4xl md:text-5xl font-semibold text-[#F6F4EF]">
              {BRAND_INFO.closingTagline}
            </p>
          </div>

          <div className="w-full max-w-sm">
            <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#E6D3CE] mb-3">
              Avisos de ingresos
            </p>
            <p className="text-sm text-[#E6D3CE]/85 leading-relaxed mb-5">
              Te avisamos directo por WhatsApp cuando entra mercadería nueva o reposición de stock.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={alertsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-2 whitespace-nowrap px-6 py-2.5 rounded-full bg-[#F6F4EF] text-[#121212] text-[13px] font-medium tracking-[0.03em] hover:bg-[#D90429] hover:text-[#F6F4EF] transition-colors active:scale-[0.97]"
              >
                <span>Recibir ingresos por WhatsApp</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" strokeWidth={1.7} />
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-10 mb-14">
          <nav aria-label="Navegación pie de página" className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
            <Link
              to="/coleccion"
              className="min-h-[44px] inline-flex items-center whitespace-nowrap py-2 text-[#F6F4EF]/90 hover:text-[#D90429] transition-colors"
            >
              Colección
            </Link>
            <Link
              to="/sobre-ch"
              className="min-h-[44px] inline-flex items-center whitespace-nowrap py-2 text-[#F6F4EF]/90 hover:text-[#D90429] transition-colors"
            >
              Sobre CH
            </Link>
            <Link
              to="/retiros"
              className="min-h-[44px] inline-flex items-center whitespace-nowrap py-2 text-[#F6F4EF]/90 hover:text-[#D90429] transition-colors"
            >
              Retiros y envíos
            </Link>
            <Link
              to="/retiros#pedido-especial"
              className="min-h-[44px] inline-flex items-center whitespace-nowrap py-2 text-[#F6F4EF]/90 hover:text-[#D90429] transition-colors"
            >
              Pedido Especial
            </Link>
          </nav>

          <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-[#E6D3CE]">
            <a
              href={BRAND_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center whitespace-nowrap py-2 hover:text-[#F6F4EF] transition-colors"
            >
              Instagram {BRAND_INFO.instagram}
            </a>
            <a
              href={`mailto:${BRAND_INFO.email}`}
              className="min-h-[44px] inline-flex items-center whitespace-nowrap py-2 hover:text-[#F6F4EF] transition-colors"
            >
              {BRAND_INFO.email}
            </a>
            <a
              href={buildWhatsAppLink('Hola Chiara! Te escribo desde la web de CH. Chiara Bags.')}
              target="_blank"
              rel="noopener noreferrer"
              className="tabular-nums min-h-[44px] inline-flex items-center whitespace-nowrap py-2 hover:text-[#F6F4EF] transition-colors"
            >
              WhatsApp {BRAND_INFO.whatsappDisplay}
            </a>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#E6D3CE]/70">
          <p>CH. Chiara Bags · Carteras &amp; marroquinería</p>
          <p>Nueva Córdoba · Arroyito · Río Tercero · Envíos a todo el país</p>
        </div>
      </div>
    </footer>
  );
}
