import { useRef, useState } from 'react';
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { preloadRoute } from '../lib/routePreload';
import { rubberband } from '../utils/fluidPhysics';

const selection = ['bandolera-nala', 'bolso-adele-negro', 'sobre-felipa-nude']
  .flatMap(slug => PRODUCTS.filter(product => product.slug === slug));

export function CollectionCover() {
  const [current, setCurrent] = useState(0);
  const start = useRef<{
    id: number; x: number; y: number; width: number; time: number;
  } | null>(null);
  const offset = useMotionValue(0);
  const shift = useSpring(offset, { stiffness: 510, damping: 38, mass: .72 });
  // Keep both photo layers covering the frame as the finger moves.
  const crop = useTransform(shift, x => 1 + Math.abs(x) * .021);
  const translate = useTransform(shift, x => x + '%');
  const resetGesture = () => {
    start.current = null;
    offset.set(0);
  };

  const travel = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: travel, offset: ['start start', 'end start'] });
  // Follow the native scroll, smoothing wheel steps without taking over the gesture.
  const progress = useSpring(scrollYProgress, { stiffness: 260, damping: 32, mass: .9 });
  const scale = useTransform(progress, [0, 1], [1, 1.055]);
  const detailScale = useTransform(progress, [0, 1], [1.09, 1]);
  // Leave a dead zone so reversing slightly never leaves two shots superimposed.
  const studio = useMotionValue(0);
  useMotionValueEvent(scrollYProgress, 'change', value => {
    if (value > .46) studio.set(1);
    else if (value < .32) studio.set(0);
  });
  const reveal = useSpring(studio, { stiffness: 135, damping: 23, mass: .95 });
  const indent = useTransform(progress, [0, 1], ['0em', '.12em']);
  const product = selection[current];
  const step = (delta: number) => {
    setCurrent(value => (value + delta + selection.length) % selection.length);
  };

  return (
    <section className="cover-story" aria-labelledby="home-title">
      <div ref={travel} className="cover-travel" aria-hidden />
      <div className="collection-cover">
        <div className="cover-copy">
          <h1 id="home-title">Carteras <motion.span style={{ x: reduced ? 0 : indent }}>y bolsos</motion.span></h1>
          <p className="cover-intro">La selección de Chiara para todos los días.</p>
          <Link
            to="/coleccion"
            onFocus={() => preloadRoute('/coleccion')}
            onPointerEnter={() => preloadRoute('/coleccion')}
            className="cover-cta glass-ink"
          >
            Ver colección <ArrowRight aria-hidden size={19} strokeWidth={1.6} />
          </Link>
        </div>
        <div
          className="cover-photo"
          role="group"
          aria-label="Modelos destacados"
          onPointerDown={event => {
            if (event.pointerType !== 'touch' || !event.isPrimary ||
              (event.target instanceof Element && event.target.closest('a, button'))) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            start.current = {
              id: event.pointerId, x: event.clientX, y: event.clientY,
              width: event.currentTarget.clientWidth, time: event.timeStamp,
            };
          }}
          onPointerMove={event => {
            const origin = start.current;
            if (reduced || !origin || origin.id !== event.pointerId) return;
            const dx = event.clientX - origin.x;
            if (Math.abs(dx) <= Math.abs(event.clientY - origin.y)) return;
            offset.set(rubberband(dx / origin.width * 100, 3.5, .23));
          }}
          onLostPointerCapture={resetGesture}
          onPointerCancel={resetGesture}
          onPointerUp={event => {
            const origin = start.current;
            if (!origin || origin.id !== event.pointerId) return;
            const dx = event.clientX - origin.x;
            const dy = event.clientY - origin.y;
            const speed = Math.abs(dx) / Math.max(1, event.timeStamp - origin.time);
            resetGesture();
            const threshold = speed > .5 ? 24 : Math.min(64, origin.width * .13);
            if (Math.abs(dx) > Math.max(threshold, Math.abs(dy) * 1.2)) step(dx < 0 ? 1 : -1);
          }}
        >
          <motion.div className="cover-frames" style={reduced ? undefined : { x: translate, scale: crop }}>
            <motion.div className="cover-looks" style={{ scale: reduced ? 1 : scale }}>
              {selection.map((item, i) => (
                <img
                  key={item.slug} src={item.lifestyleImage}
                  alt={i === 0 ? 'Bandolera Nala cruzada sobre una chaqueta clara' : item.name}
                  aria-hidden={i !== current} width={750} height={1000}
                  fetchPriority={i === 0 ? 'high' : 'low'}
                  className={i === current ? 'is-current' : ''}
                />
              ))}
            </motion.div>
            {!reduced && (
              <motion.div className="cover-detail" aria-hidden style={{ opacity: reveal }}>
                <motion.div className="cover-looks" style={{ scale: detailScale }}>
                  {selection.map((item, i) => (
                    <img key={item.slug} src={item.studioImage} alt="" width={750} height={1000}
                      fetchPriority="low" className={i === current ? 'is-current' : ''} />
                  ))}
                </motion.div>
              </motion.div>
            )}
          </motion.div>
          <div className="cover-tools">
            <div aria-live="polite" aria-atomic="true">
              <Link to={`/coleccion/${product.slug}`} className="liquid-glass cover-product"
                onFocus={() => preloadRoute('/coleccion/' + product.slug)}
                onPointerEnter={() => preloadRoute('/coleccion/' + product.slug)}>
                <span key={product.slug}>{product.name}</span>
                <ArrowUpRight aria-hidden size={17} strokeWidth={1.7} />
              </Link>
            </div>
            <div className="cover-arrows">
              <button type="button" className="liquid-glass" aria-label="Modelo anterior" onClick={() => step(-1)}>
                <ArrowLeft aria-hidden size={20} strokeWidth={1.6} />
              </button>
              <button type="button" className="liquid-glass" aria-label="Modelo siguiente" onClick={() => step(1)}>
                <ArrowRight aria-hidden size={20} strokeWidth={1.6} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
