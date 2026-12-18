import { useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';

export const TILT_PERSPECTIVE_PX = 1000;
export const TILT_MAX_DEG = 17.5;
export const TILT_ELEVATION_Z = 18;
const DRAG_THRESHOLD_PX = 8;

/**
 * Shared pointer-responsive 3D corner tilt hook.
 * Nearest corner leans toward the viewer (+Z), opposite corner recedes (-Z),
 * using simultaneous rotateX and rotateY interpolated via GSAP.
 */
export function usePerspectiveTilt({
  cardRef,
  disabled = false,
  onTiltUpdate,
  onInteractStart,
  onInteractEnd,
} = {}) {
  const stateRef = useRef({ rx: 0, ry: 0, tz: 0 });
  const tweenRef = useRef(null);
  const interactingRef = useRef(false);
  const pointerDownRef = useRef(null);
  const draggedRef = useRef(false);

  const applyTransform = useCallback(() => {
    const cardEl = cardRef?.current;
    if (!cardEl) return;
    const { rx, ry, tz } = stateRef.current;
    gsap.set(cardEl, {
      transform: `translateZ(${tz.toFixed(2)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`,
    });
    if (onTiltUpdate) {
      onTiltUpdate(stateRef.current);
    }
  }, [cardRef, onTiltUpdate]);

  const resetTilt = useCallback(
    (immediate = false) => {
      interactingRef.current = false;
      tweenRef.current?.kill();
      if (immediate) {
        stateRef.current.rx = 0;
        stateRef.current.ry = 0;
        stateRef.current.tz = 0;
        applyTransform();
        onInteractEnd?.();
        return;
      }

      tweenRef.current = gsap.to(stateRef.current, {
        rx: 0,
        ry: 0,
        tz: 0,
        duration: 0.72,
        ease: 'power3.out',
        onUpdate: applyTransform,
        onComplete: () => {
          if (!interactingRef.current) {
            onInteractEnd?.();
          }
        },
      });
    },
    [applyTransform, onInteractEnd]
  );

  const tiltToPoint = useCallback(
    (clientX, clientY) => {
      if (disabled) return;
      const cardEl = cardRef?.current;
      if (!cardEl) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const rect = cardEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const nx = Math.max(
        -1,
        Math.min(1, (clientX - (rect.left + rect.width / 2)) / (rect.width / 2))
      );
      const ny = Math.max(
        -1,
        Math.min(1, (clientY - (rect.top + rect.height / 2)) / (rect.height / 2))
      );

      tweenRef.current?.kill();
      tweenRef.current = gsap.to(stateRef.current, {
        rx: ny * TILT_MAX_DEG,
        ry: -nx * TILT_MAX_DEG,
        tz: TILT_ELEVATION_Z,
        duration: 0.24,
        ease: 'power3.out',
        onUpdate: applyTransform,
      });
    },
    [applyTransform, cardRef, disabled]
  );

  useEffect(() => {
    return () => {
      tweenRef.current?.kill();
    };
  }, []);

  const onPointerEnter = useCallback(
    (e) => {
      if (disabled || e.pointerType !== 'mouse') return;
      if (!interactingRef.current) {
        interactingRef.current = true;
        onInteractStart?.();
      }
      tiltToPoint(e.clientX, e.clientY);
    },
    [disabled, onInteractStart, tiltToPoint]
  );

  const onPointerDown = useCallback(
    (e) => {
      if (disabled) return;
      pointerDownRef.current = { x: e.clientX, y: e.clientY };
      draggedRef.current = false;
      if (e.pointerType !== 'mouse') {
        if (!interactingRef.current) {
          interactingRef.current = true;
          onInteractStart?.();
        }
        tiltToPoint(e.clientX, e.clientY);
      }
    },
    [disabled, onInteractStart, tiltToPoint]
  );

  const onPointerMove = useCallback(
    (e) => {
      if (disabled) return;
      if (e.pointerType !== 'mouse' && !pointerDownRef.current) return;
      if (pointerDownRef.current) {
        const dist = Math.hypot(
          e.clientX - pointerDownRef.current.x,
          e.clientY - pointerDownRef.current.y
        );
        if (dist > DRAG_THRESHOLD_PX) {
          draggedRef.current = true;
        }
      }
      tiltToPoint(e.clientX, e.clientY);
    },
    [disabled, tiltToPoint]
  );

  const onPointerEnd = useCallback(
    (e) => {
      if (e.type === 'pointerleave' && e.pointerType !== 'mouse') return;
      pointerDownRef.current = null;
      resetTilt(false);
    },
    [resetTilt]
  );

  const consumeWasDrag = useCallback(() => {
    if (draggedRef.current) {
      draggedRef.current = false;
      return true;
    }
    return false;
  }, []);

  return {
    tiltStateRef: stateRef,
    applyTransform,
    resetTilt,
    consumeWasDrag,
    handlers: {
      onPointerEnter,
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
      onPointerLeave: onPointerEnd,
    },
  };
}
