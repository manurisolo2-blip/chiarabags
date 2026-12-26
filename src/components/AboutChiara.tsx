import { motion, useReducedMotion } from 'framer-motion';
import sobreChiara1Img from '../assets/images/lifestyle/sobre-chiara-1.webp';
import sobreChiara2Img from '../assets/images/lifestyle/sobre-chiara-2.webp';
import { BRAND_INFO, CURATED_BRANDS } from '../data/products';

export function AboutChiara() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="curaduria"
      aria-label="Sobre Chiara"
      className="w-full px-5 md:px-10 lg:px-12 pt-12 md:pt-16"
    >
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5"
        >
          <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-accent-burgundy mb-4">
            Sobre CH
          </p>

          <h1 className="display-heading text-4xl sm:text-5xl xl:text-6xl font-medium text-espresso mb-8">
            Cómo elijo cada cartera
          </h1>

          <div className="space-y-4 text-base text-ink-muted leading-[1.65] max-w-[52ch]">
            {BRAND_INFO.manifestoParagraphs.map((paragraph, idx) => (
              <p key={idx} className={idx === 2 ? 'text-[#121212] font-medium' : ''}>
                {paragraph}
              </p>
            ))}
          </div>

          <div className="mt-7">
            <h2 className="text-sm font-medium text-accent-burgundy mb-2">Marcas que elegí</h2>
            <p className="font-serif text-xl md:text-2xl text-espresso leading-snug text-pretty">
              {new Intl.ListFormat('es-AR').format(CURATED_BRANDS)}
            </p>
          </div>
        </motion.div>

        <div className="lg:col-span-7 grid grid-cols-12 gap-5 md:gap-8 items-start">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="col-span-7 bg-[#EAE4DC] aspect-[4/5] overflow-hidden"
          >
            <img
              src={sobreChiara1Img}
              alt="Carteras en negro, suela y nude sobre una tela bordó"
              width={750}
              height={1000}
              className="w-full h-full object-cover"
              loading="lazy"
              decoding="async"
            />
          </motion.div>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="col-span-5 pt-14 md:pt-24"
          >
            <div className="bg-[#EAE4DC] aspect-[4/5] overflow-hidden">
              <img
                src={sobreChiara2Img}
                alt="Manos sobre el cierre de una cartera suela junto a la ventana"
                width={750}
                height={1000}
                className="w-full h-full object-cover"
                loading="lazy"
                decoding="async"
              />
            </div>
            <p className="mt-3 text-xs text-[#5A5550] leading-relaxed">
              Antes de elegir cada modelo, reviso los herrajes, pruebo los cierres y veo qué entra.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
