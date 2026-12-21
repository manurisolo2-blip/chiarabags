import { useState } from 'react';
import { Link } from 'react-router-dom';
import { animate, motion, useMotionValue, useReducedMotion } from 'framer-motion';
import { Mail } from 'lucide-react';
import { BRAND_INFO, buildWhatsAppLink } from '../data/products';

function BagCharm() {
  const [black, setBlack] = useState(false);
  const reduced = useReducedMotion();
  const angle = useMotionValue(0);

  function swing(impulse: number) {
    if (reduced) return;
    // Add momentum at the pivot instead of resetting the bag on every touch.
    const velocity = Math.max(-185, Math.min(185, angle.getVelocity() + impulse));
    animate(angle, 0, {
      type: 'spring', velocity, stiffness: 92, damping: 4.2,
      mass: 1, restDelta: .035, restSpeed: .16,
    });
  }

  return (
    <button className="footer-charm" aria-label="Cambiar la cartera de la firma" type="button"
      onPointerEnter={event => {
        if (event.pointerType !== 'mouse') return;
        const { left, width } = event.currentTarget.getBoundingClientRect();
        swing(event.clientX < left + width / 2 ? -105 : 105);
      }}
      onClick={() => {
        setBlack(value => !value);
        swing(angle.getVelocity() < 0 ? -145 : 145);
      }}>
      <motion.span aria-hidden style={{ rotate: reduced ? 0 : angle }}>
        <img loading="lazy" src="/bags/rail/cartera-dalk.webp" alt="" draggable={false} className={black ? '' : 'is-visible'} />
        <img loading="lazy" src="/bags/rail/bolso-adele-negro.webp" alt="" draggable={false} className={black ? 'is-visible' : ''} />
      </motion.span>
    </button>
  );
}

export function FooterEspresso() {
  const alertsHref = buildWhatsAppLink(
    'Hola Chiara! Quiero sumarme a los avisos cuando ingresen modelos nuevos a CH. Chiara Bags.',
  );
  return (
    <footer className="espresso-footer">
      <div className="footer-signature">
        <Link to="/" aria-label="Chiara Bags, inicio"><span>Chiara</span> <span>Bags</span></Link>
        <BagCharm />
      </div>
      <div className="footer-links">
        <nav aria-label="Pie de página">
          <Link to="/coleccion">Colección</Link>
          <Link to="/sobre-ch">Sobre CH</Link>
          <Link to="/retiros">Retiros y envíos</Link>
          <Link to="/retiros#pedido-especial">Pedido especial</Link>
          <a href={alertsHref} target="_blank" rel="noopener noreferrer" title="Recibir avisos por WhatsApp">Avisos de ingresos</a>
        </nav>
        <div className="footer-contact">
          <a href={BRAND_INFO.instagramUrl} target="_blank" rel="noopener noreferrer"
            aria-label="Instagram de Chiara Bags" title="Instagram">
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7">
              <rect x="3" y="3" width="18" height="18" rx="5.5" />
              <circle cx="12" cy="12" r="4.25" />
              <circle cx="17.6" cy="6.5" r="1.1" fill="currentColor" stroke="none" />
            </svg>
          </a>
          <a href={'mailto:' + BRAND_INFO.email} aria-label="Enviar un correo a Chiara" title="Correo">
            <Mail aria-hidden strokeWidth={1.6} />
          </a>
          <a href={buildWhatsAppLink('Hola Chiara! Te escribo desde la web de CH. Chiara Bags.')}
            target="_blank" rel="noopener noreferrer" aria-label="Escribir a Chiara por WhatsApp" title="WhatsApp">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7.1 20.2 2.5 21.5l1.3-4.7a9.45 9.45 0 1 1 3.3 3.4Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
              <path fill="currentColor" d="M8 7.1c.4-.4 1.3-.5 1.65-.1l1.17 2.62c.17.41-.2.83-.85 1.5-.42.41.84 1.81 1.34 2.21.72.62 1.93 1.42 2.27 1.01l.94-1.14c.23-.29.47-.29.88-.11l2.18 1.05c.42.22.3 1.38-.2 2.03-.78.99-2.25 1.42-4.73.31-2.65-1.2-4.51-3.37-5.41-5.24C6.45 9.5 6.94 8 8 7.1Z" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  );
}
