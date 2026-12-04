import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';

export function CustomCursor() {
  const prefersReduced = useReducedMotion();
  const [eligible, setEligible] = useState(false);
  const [visible, setVisible] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [lastLabel, setLastLabel] = useState<string>('');
  const [hoverInteractive, setHoverInteractive] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const lastTargetRef = useRef<EventTarget | null>(null);
  const visibleRef = useRef(false);

  const mouseX = useMotionValue(-120);
  const mouseY = useMotionValue(-120);

  const dotX = useSpring(mouseX, { stiffness: 900, damping: 50, mass: 0.2 });
  const dotY = useSpring(mouseY, { stiffness: 900, damping: 50, mass: 0.2 });
  const ringX = useSpring(mouseX, { stiffness: 185, damping: 24, mass: 0.45 });
  const ringY = useSpring(mouseY, { stiffness: 185, damping: 24, mass: 0.45 });

  useEffect(() => {
    if (prefersReduced) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => {
      setEligible(mq.matches);
      if (!mq.matches) {
        visibleRef.current = false;
        setVisible(false);
        document.body.classList.remove('custom-cursor-active');
      }
    };
    sync();
    mq.addEventListener('change', sync);
    return () => {
      mq.removeEventListener('change', sync);
      document.body.classList.remove('custom-cursor-active');
    };
  }, [prefersReduced]);

  useEffect(() => {
    if (!eligible) return;

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;

      mouseX.set(e.clientX);
      mouseY.set(e.clientY);

      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }
      if (!document.body.classList.contains('custom-cursor-active')) {
        document.body.classList.add('custom-cursor-active');
      }

      if (e.target === lastTargetRef.current) return;
      lastTargetRef.current = e.target;

      const target = e.target as HTMLElement | null;
      const cursorEl = target?.closest<HTMLElement>('[data-cursor]');
      const nextLabel = cursorEl?.getAttribute('data-cursor') || null;
      if (nextLabel) {
        setLastLabel(nextLabel);
      }
      setLabel(nextLabel);

      const interactiveEl = target?.closest('button, a, input, [role="button"]');
      setHoverInteractive(Boolean(interactiveEl) && !nextLabel);
    };

    const handleLeave = () => {
      lastTargetRef.current = null;
      visibleRef.current = false;
      setVisible(false);
      setLabel(null);
      setHoverInteractive(false);
      document.body.classList.remove('custom-cursor-active');
    };

    const handleDown = () => setIsPressed(true);
    const handleUp = () => setIsPressed(false);

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    window.addEventListener('pointerdown', handleDown);
    window.addEventListener('pointerup', handleUp);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      document.body.classList.remove('custom-cursor-active');
    };
  }, [eligible, mouseX, mouseY]);

  if (!eligible || !visible) return null;

  return (
    <div aria-hidden="true" className="fixed inset-0 z-[99999] pointer-events-none">
      {/* Outer 36px lerp ring (compositor-only transform & opacity) */}
      <motion.div
        className="fixed top-0 left-0 rounded-full border-[1.5px]"
        style={{
          x: ringX,
          y: ringY,
          translateX: '-50%',
          translateY: '-50%',
          width: 36,
          height: 36,
        }}
        animate={{
          scale: label ? 0.55 : isPressed ? 0.84 : hoverInteractive ? 1.45 : 1,
          opacity: label ? 0 : 1,
          borderColor: hoverInteractive ? '#D90429' : 'rgba(18, 18, 18, 0.55)',
          backgroundColor: hoverInteractive ? 'rgba(217, 4, 41, 0.08)' : 'rgba(217, 4, 41, 0)',
        }}
        transition={{ type: 'spring', bounce: 0, duration: 0.22 }}
      />

      {/* Center 8px solid dot */}
      <motion.div
        className="fixed top-0 left-0 w-2 h-2 rounded-full bg-[#D90429]"
        style={{
          x: dotX,
          y: dotY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          scale: label ? 0.4 : isPressed ? 0.85 : hoverInteractive ? 0.85 : 1,
          opacity: label ? 0 : 1,
        }}
        transition={{ type: 'spring', bounce: 0, duration: 0.16 }}
      />

      {/* Contextual dark label pill (strictly composited scale & opacity) */}
      <motion.div
        className="fixed top-0 left-0 h-8 px-3.5 rounded-full bg-[#121212] flex items-center justify-center shadow-sm"
        style={{
          x: dotX,
          y: dotY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          scale: label ? (isPressed ? 0.94 : 1) : 0.78,
          opacity: label ? 1 : 0,
        }}
        transition={{ type: 'spring', bounce: 0, duration: 0.18 }}
      >
        <span className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#F6F4EF] whitespace-nowrap leading-none">
          <span className="w-1.5 h-1.5 rounded-full bg-[#D90429]" />
          {label ?? lastLabel}
        </span>
      </motion.div>
    </div>
  );
}
