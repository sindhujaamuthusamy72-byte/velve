import { useEffect, useRef, useState } from 'react';
import './CustomCursor.css';

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(() => {
    if (typeof window === 'undefined') return false;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return finePointer && !reducedMotion;
  });

  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    const mqPointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const updateCapability = () => {
      setEnabled(mqPointer.matches && !mqMotion.matches);
    };

    mqPointer.addEventListener('change', updateCapability);
    mqMotion.addEventListener('change', updateCapability);

    return () => {
      mqPointer.removeEventListener('change', updateCapability);
      mqMotion.removeEventListener('change', updateCapability);
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('has-custom-cursor');
      return undefined;
    }

    document.documentElement.classList.add('has-custom-cursor');

    const dotEl = dotRef.current;
    const ringEl = ringRef.current;
    if (!dotEl || !ringEl) return undefined;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let visible = false;
    let mode = 'default';
    let rafId = 0;

    const applyMode = (nextMode) => {
      if (mode === nextMode) return;
      mode = nextMode;
      ringEl.dataset.state = nextMode;
      dotEl.dataset.state = nextMode;
    };

    const resolveModeFromTarget = (target) => {
      if (!(target instanceof Element)) return 'default';
      if (target.closest('[data-cursor="product"]')) return 'product';
      if (target.closest('a, button, [role="button"]')) return 'product';
      if (target.closest('[data-cursor="image"]')) return 'image';
      return 'default';
    };

    const onMouseMove = (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
      if (!visible) {
        ringX = mouseX;
        ringY = mouseY;
        visible = true;
        dotEl.style.opacity = '1';
        ringEl.style.opacity = '1';
      }
      applyMode(resolveModeFromTarget(event.target));
    };

    const onMouseLeave = () => {
      visible = false;
      dotEl.style.opacity = '0';
      ringEl.style.opacity = '0';
    };

    const tick = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;

      dotEl.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      ringEl.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className="velve-cursor" aria-hidden="true">
      <div ref={ringRef} className="velve-cursor__ring" data-state="default" />
      <div ref={dotRef} className="velve-cursor__dot" data-state="default" />
    </div>
  );
}
