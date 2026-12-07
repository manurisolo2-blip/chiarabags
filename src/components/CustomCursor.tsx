import { useEffect, useRef, useState } from 'react';

/**
 * Native OS cursor follower rendering a miniature structured handbag charm
 * suspended beneath the pointer tail on fine-pointer desktop devices.
 * Never hides or overrides the system cursor.
 */
export function CustomCursor() {
  const [eligible, setEligible] = useState(false);
  const bagRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fineMq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncEligibility = () => {
      setEligible(fineMq.matches && !motionMq.matches);
    };

    syncEligibility();
    fineMq.addEventListener('change', syncEligibility);
    motionMq.addEventListener('change', syncEligibility);

    return () => {
      fineMq.removeEventListener('change', syncEligibility);
      motionMq.removeEventListener('change', syncEligibility);
    };
  }, []);

  useEffect(() => {
    if (!eligible) return;

    const st = {
      tx: -120,
      ty: -120,
      x: -120,
      y: -120,
      vx: 0,
      angle: 0,
      omega: 0,
      scale: 1,
      pressOffset: 0,
      visible: false,
      overInput: false,
      overInteractive: false,
      pressed: false,
      running: false,
      lastTime: 0,
      rafId: 0,
      lastTarget: null as EventTarget | null,
    };

    const tick = (now: number) => {
      const el = bagRef.current;
      if (!el) {
        st.running = false;
        st.rafId = 0;
        return;
      }

      const dt = st.lastTime ? Math.min(0.032, (now - st.lastTime) / 1000) : 0.016;
      st.lastTime = now;

      const follow = 1 - Math.exp(-26 * dt);
      const nx = st.x + (st.tx - st.x) * follow;
      const ny = st.y + (st.ty - st.y) * follow;
      const invDt = 1 / Math.max(dt, 0.001);
      const nextVx = (nx - st.x) * invDt;
      const ax = (nextVx - st.vx) * invDt;

      st.vx = nextVx;
      st.x = nx;
      st.y = ny;

      // Damped pendulum driven by horizontal pointer acceleration & velocity
      const drive = Math.max(-28, Math.min(28, -ax * 0.0085 - st.vx * 0.004));
      const subSteps = 2;
      const subDt = dt / subSteps;
      for (let i = 0; i < subSteps; i++) {
        const alpha = drive - 38 * Math.sin(st.angle) - 6.5 * st.omega;
        st.omega += alpha * subDt;
        st.angle = Math.max(-0.72, Math.min(0.72, st.angle + st.omega * subDt));
      }

      const targetScale = st.pressed ? 0.92 : st.overInteractive ? 1.1 : 1;
      const targetPress = st.pressed ? 2.5 : 0;
      st.scale += (targetScale - st.scale) * follow;
      st.pressOffset += (targetPress - st.pressOffset) * follow;

      el.style.transform = `translate3d(${(st.x - 13).toFixed(1)}px, ${(st.y - 3 + st.pressOffset).toFixed(1)}px, 0) rotate(${(st.angle * 57.2958).toFixed(2)}deg) scale(${st.scale.toFixed(3)})`;
      el.style.opacity = !st.visible ? '0' : st.overInput ? '0.32' : '1';

      const settled =
        Math.abs(st.tx - st.x) < 0.08 &&
        Math.abs(st.ty - st.y) < 0.08 &&
        Math.abs(st.angle) < 0.002 &&
        Math.abs(st.omega) < 0.002 &&
        Math.abs(targetScale - st.scale) < 0.002 &&
        Math.abs(targetPress - st.pressOffset) < 0.05;

      if (settled) {
        st.running = false;
        st.lastTime = 0;
        st.rafId = 0;
        return;
      }

      st.rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (st.running) return;
      st.running = true;
      st.lastTime = 0;
      st.rafId = window.requestAnimationFrame(tick);
    };

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;

      const nextTx = e.clientX + 14;
      const nextTy = e.clientY + 18;

      if (!st.visible) {
        st.x = nextTx;
        st.y = nextTy;
        st.vx = 0;
        st.angle = 0;
        st.omega = 0;
      }

      st.tx = nextTx;
      st.ty = nextTy;
      st.visible = true;

      if (e.target !== st.lastTarget) {
        st.lastTarget = e.target;
        const target = e.target as HTMLElement | null;
        st.overInput = Boolean(
          target?.closest('input, textarea, select, [contenteditable="true"]'),
        );
        st.overInteractive =
          !st.overInput && Boolean(target?.closest('a, button, [role="button"]'));
      }

      startLoop();
    };

    const handleDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      st.pressed = true;
      st.omega += st.vx >= 0 ? 1.8 : -1.8;
      startLoop();
    };

    const handleUp = () => {
      st.pressed = false;
      startLoop();
    };

    const handleLeave = () => {
      st.visible = false;
      st.pressed = false;
      st.lastTarget = null;
      startLoop();
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown, { passive: true });
    window.addEventListener('pointerup', handleUp, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      document.removeEventListener('mouseleave', handleLeave);
      if (st.rafId) {
        window.cancelAnimationFrame(st.rafId);
      }
    };
  }, [eligible]);

  if (!eligible) return null;

  return (
    <div
      ref={bagRef}
      data-testid="cursor-bag"
      aria-hidden="true"
      className="fixed top-0 left-0 z-[99999] pointer-events-none opacity-0 transition-opacity duration-150 ease-out"
      style={{
        width: 26,
        height: 30,
        transformOrigin: '50% 10%',
        willChange: 'transform, opacity',
        filter: 'drop-shadow(0 3px 6px rgba(18, 18, 18, 0.28))',
      }}
    >
      <svg
        width="26"
        height="30"
        viewBox="0 0 26 30"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Ivory halo behind the arched handle for crisp legibility on dark surfaces */}
        <path
          d="M8.5 10.5V7.8C8.5 5.15 10.5 3.2 13 3.2C15.5 3.2 17.5 5.15 17.5 7.8V10.5"
          stroke="#F6F4EF"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {/* Arched top handle */}
        <path
          d="M8.5 10.5V7.8C8.5 5.15 10.5 3.2 13 3.2C15.5 3.2 17.5 5.15 17.5 7.8V10.5"
          stroke="#121212"
          strokeWidth="1.75"
          strokeLinecap="round"
        />

        {/* Structured obsidian handbag silhouette */}
        <path
          d="M5.2 10.5H20.8L22.2 25.2C22.3 26.2 21.5 27 20.5 27H5.5C4.5 27 3.7 26.2 3.8 25.2L5.2 10.5Z"
          fill="#121212"
          stroke="#F6F4EF"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />

        {/* Envelope flap seam */}
        <path
          d="M5.2 14.2L13 18.1L20.8 14.2"
          stroke="#463E3A"
          strokeWidth="1.15"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Champagne-gold clasp & handle hardware rings */}
        <circle cx="8.5" cy="10.7" r="1.15" fill="#D6C7B2" />
        <circle cx="17.5" cy="10.7" r="1.15" fill="#D6C7B2" />
        <rect x="11.8" y="16.4" width="2.4" height="3.2" rx="0.8" fill="#D6C7B2" />

        {/* Signature electric-red miniature hang-tag */}
        <path d="M18.3 11.4L20.7 13.8" stroke="#D6C7B2" strokeWidth="0.9" strokeLinecap="round" />
        <rect
          x="19.8"
          y="13.6"
          width="3.2"
          height="4.8"
          rx="0.9"
          transform="rotate(-14 19.8 13.6)"
          fill="#D90429"
          stroke="#F6F4EF"
          strokeWidth="0.65"
        />
      </svg>
    </div>
  );
}
