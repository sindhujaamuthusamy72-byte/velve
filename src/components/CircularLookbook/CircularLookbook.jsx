import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import gsap from 'gsap';
import './CircularLookbook.css';

const HOLD_SECONDS = 1.0;
const TRANSITION_SECONDS = 0.9;
const PERSPECTIVE_PX = 1800;
const DRAG_THRESHOLD_PX = 7;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function getCircularDelta(index, progress, total) {
  let delta = (((index - progress) % total) + total) % total;
  if (delta > total / 2) delta -= total;
  return delta;
}

function computeStageMetrics(stageWidth, viewportHeight, total) {
  const stepAngle = (Math.PI * 2) / total;
  const w = Math.max(320, stageWidth || 1200);
  const vh = Math.max(560, viewportHeight || 840);

  let cardH;
  let cardW;
  let xSide;

  if (w >= 1024) {
    cardH = Math.round(clamp(vh * 0.5, 320, 480));
    cardW = Math.round(Math.min(cardH * 0.75, w * 0.255));
    cardH = Math.round(cardW / 0.75);
    xSide = Math.min(w * 0.3, cardW * 1.05);
  } else if (w >= 640) {
    cardH = Math.round(clamp(vh * 0.44, 265, 390));
    cardW = Math.round(Math.min(cardH * 0.75, w * 0.33));
    cardH = Math.round(cardW / 0.75);
    xSide = Math.min(w * 0.31, cardW * 1.0);
  } else {
    cardW = Math.round(clamp(w * 0.44, 152, 204));
    cardH = Math.round(cardW / 0.75);
    const maxH = Math.round(clamp(vh * 0.4, 220, 300));
    if (cardH > maxH) {
      cardH = maxH;
      cardW = Math.round(cardH * 0.75);
    }
    xSide = w * 0.34;
  }

  const rx = xSide / Math.sin(stepAngle);
  const rz = clamp(rx * 0.56, 175, 330);
  const ry = Math.min(16, cardH * 0.032);

  return {
    stageHeight: Math.round(cardH + 26),
    cardW,
    cardH,
    xSide,
    rx,
    rz,
    ry,
    stepAngle,
  };
}

export default function CircularLookbook({ items }) {
  const total = items.length;

  const [imagesReady, setImagesReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [isPaused, setIsPaused] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [isDragging, setIsDragging] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [stageBox, setStageBox] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 840,
  }));

  const stageRef = useRef(null);
  const itemRefs = useRef([]);
  const veilRefs = useRef([]);

  const orbitRef = useRef({ progress: 0 });
  const targetProgressRef = useRef(0);
  const orbitTweenRef = useRef(null);
  const autoplayCallRef = useRef(null);

  const activeIndexRef = useRef(0);
  const imagesReadyRef = useRef(false);
  const reducedMotionRef = useRef(reducedMotion);
  const isPausedRef = useRef(isPaused);
  const isDraggingRef = useRef(false);
  const didDragRef = useRef(false);
  const dragResetTimerRef = useRef(null);

  const metrics = useMemo(
    () => computeStageMetrics(stageBox.width, stageBox.height, total),
    [stageBox.width, stageBox.height, total]
  );

  // Consistent uniform 3:4 frame box across all 10 photographs so React never mutates
  // inline dimension styles mid-transition and side spacing stays balanced.
  const itemBoxStyle = useMemo(
    () => ({
      width: `${metrics.cardW}px`,
      height: `${metrics.cardH}px`,
      marginLeft: `${-metrics.cardW / 2}px`,
      marginTop: `${-metrics.cardH / 2}px`,
    }),
    [metrics.cardW, metrics.cardH]
  );

  const frameBoxStyle = useMemo(
    () => ({
      width: `${metrics.cardW}px`,
      height: `${metrics.cardH}px`,
    }),
    [metrics.cardW, metrics.cardH]
  );

  const metricsRef = useRef(metrics);
  useEffect(() => {
    metricsRef.current = metrics;
  }, [metrics]);

  useEffect(() => {
    imagesReadyRef.current = imagesReady;
  }, [imagesReady]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  // Listen to OS reduced-motion preference dynamically
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event) => {
      setReducedMotion(event.matches);
      setIsPaused(event.matches);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Measure stage dimensions smoothly on resize
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return undefined;

    const updateBox = () => {
      setStageBox({
        width: stageEl.clientWidth || window.innerWidth,
        height: window.innerHeight,
      });
    };

    updateBox();

    const ro = new ResizeObserver(updateBox);
    ro.observe(stageEl);
    window.addEventListener('resize', updateBox, { passive: true });

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateBox);
    };
  }, []);

  // Preload & decode all 10 photographs before enabling automated motion
  useEffect(() => {
    let active = true;
    let settled = false;

    const finish = () => {
      if (!active || settled) return;
      settled = true;
      setImagesReady(true);
    };

    const preloadPromises = items.map((item) => {
      const img = new Image();
      img.src = item.src;
      if (typeof img.decode === 'function') {
        return img.decode().catch(() => {});
      }
      return new Promise((resolve) => {
        if (img.complete) {
          resolve();
          return;
        }
        img.onload = resolve;
        img.onerror = resolve;
      });
    });

    const safetyTimeout = window.setTimeout(finish, 2500);
    Promise.all(preloadPromises).then(finish);

    return () => {
      active = false;
      window.clearTimeout(safetyTimeout);
    };
  }, [items]);

  // Core continuous 3D orbit renderer: synchronizes position, scale, rotation, opacity, veil & z-depth
  const applyOrbit = useCallback(
    (progress) => {
      const { rx, rz, ry, stepAngle } = metricsRef.current;
      const sideCosDiff = 1 - Math.cos(stepAngle);
      const fadeEndAngle = 1.2; // tucked smoothly behind before +/-72 deg

      const nearest = (((Math.round(progress) % total) + total) % total);
      if (nearest !== activeIndexRef.current) {
        activeIndexRef.current = nearest;
        setActiveIndex(nearest);
      }

      for (let i = 0; i < total; i += 1) {
        const el = itemRefs.current[i];
        if (!el) continue;

        const delta = getCircularDelta(i, progress, total);
        const theta = delta * stepAngle;
        const absTheta = Math.abs(theta);
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);

        // 3D elliptical coordinates
        const x = rx * sinT;
        const y = -ry * (1 - cosT);
        const z = rz * (cosT - 1);

        // Smooth scale: 1.0 at center, ~0.77 apparent scale at +/-36 deg
        const cosNorm = (1 + cosT) * 0.5;
        const scale = 0.36 + 0.64 * Math.pow(cosNorm, 3.8);

        // Angle side photographs gently backwards along the circular curve
        const rotateY = 34 * sinT;

        // Opacity: 1.0 at center, 0.94 at +/-36 deg, smoothstep to 0 behind the visible trio
        const sideRatio = (1 - cosT) / sideCosDiff;
        let opacity;
        if (absTheta <= stepAngle) {
          opacity = 1 - 0.06 * sideRatio;
        } else if (absTheta < fadeEndAngle) {
          const u = (fadeEndAngle - absTheta) / (fadeEndAngle - stepAngle);
          opacity = 0.94 * (u * u * (3 - 2 * u));
        } else {
          opacity = 0;
        }

        // Warm ivory veil: 0 at center, ~0.28 at side positions, rising behind
        const veilOpacity = Math.min(0.45, 0.28 * sideRatio);

        // Strictly continuous depth sorting around the closed ring
        const zIndex = Math.round((cosT + 1) * 500);

        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateY(${rotateY.toFixed(3)}deg) scale(${scale.toFixed(4)})`;
        el.style.opacity = opacity.toFixed(4);
        el.style.zIndex = String(zIndex);
        el.style.pointerEvents = opacity > 0.2 ? 'auto' : 'none';

        const veilEl = veilRefs.current[i];
        if (veilEl) {
          veilEl.style.opacity = veilOpacity.toFixed(4);
        }
      }
    },
    [total]
  );

  // Re-apply transforms whenever responsive metrics update
  useLayoutEffect(() => {
    applyOrbit(orbitRef.current.progress);
  }, [applyOrbit, metrics]);

  const clearAutoplayTimer = useCallback(() => {
    if (autoplayCallRef.current) {
      autoplayCallRef.current.kill();
      autoplayCallRef.current = null;
    }
  }, []);

  const scheduleAutoplayRef = useRef(null);

  const animateToProgress = useCallback(
    (nextTarget, duration = TRANSITION_SECONDS, ease = 'power2.inOut') => {
      clearAutoplayTimer();
      if (orbitTweenRef.current) {
        orbitTweenRef.current.kill();
        orbitTweenRef.current = null;
      }

      targetProgressRef.current = nextTarget;

      if (reducedMotionRef.current || duration <= 0) {
        orbitRef.current.progress = nextTarget;
        applyOrbit(nextTarget);
        scheduleAutoplayRef.current?.();
        return;
      }

      orbitTweenRef.current = gsap.to(orbitRef.current, {
        progress: nextTarget,
        duration,
        ease,
        onUpdate: () => {
          applyOrbit(orbitRef.current.progress);
        },
        onComplete: () => {
          orbitTweenRef.current = null;
          scheduleAutoplayRef.current?.();
        },
      });
    },
    [applyOrbit, clearAutoplayTimer]
  );

  const scheduleAutoplay = useCallback(() => {
    clearAutoplayTimer();
    if (
      !imagesReadyRef.current ||
      isPausedRef.current ||
      isDraggingRef.current ||
      orbitTweenRef.current ||
      (typeof document !== 'undefined' && document.hidden)
    ) {
      return;
    }

    autoplayCallRef.current = gsap.delayedCall(HOLD_SECONDS, () => {
      autoplayCallRef.current = null;
      const nextTarget = Math.round(targetProgressRef.current) + 1;
      animateToProgress(nextTarget, TRANSITION_SECONDS, 'power2.inOut');
    });
  }, [animateToProgress, clearAutoplayTimer]);

  useEffect(() => {
    scheduleAutoplayRef.current = scheduleAutoplay;
  }, [scheduleAutoplay]);

  // Start / pause / resume autoplay cleanly when readiness or pause state changes
  useEffect(() => {
    if (imagesReady && !isPaused) {
      scheduleAutoplay();
    } else {
      clearAutoplayTimer();
    }
    return clearAutoplayTimer;
  }, [imagesReady, isPaused, scheduleAutoplay, clearAutoplayTimer]);

  // Pause countdown while browser tab is hidden and resume cleanly when visible
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden) {
        clearAutoplayTimer();
      } else if (!orbitTweenRef.current) {
        scheduleAutoplay();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, [clearAutoplayTimer, scheduleAutoplay]);

  // Cleanup GSAP tweens and timers on unmount
  useEffect(() => {
    return () => {
      clearAutoplayTimer();
      if (orbitTweenRef.current) {
        orbitTweenRef.current.kill();
        orbitTweenRef.current = null;
      }
      if (dragResetTimerRef.current) {
        window.clearTimeout(dragResetTimerRef.current);
      }
    };
  }, [clearAutoplayTimer]);

  // Controlled step navigation: caps lookahead to prevent rapid-click whipping/flickering
  const stepBy = useCallback(
    (delta) => {
      const current = orbitRef.current.progress;
      const base = orbitTweenRef.current ? targetProgressRef.current : current;
      const rawTarget = Math.round(base) + delta;
      const minAllowed = Math.floor(current) - 1;
      const maxAllowed = Math.ceil(current) + 1;
      const nextTarget = clamp(rawTarget, minAllowed, maxAllowed);
      if (Math.abs(nextTarget - current) < 0.01) return;

      const distance = Math.abs(nextTarget - current);
      const duration = clamp(distance * TRANSITION_SECONDS, 0.52, 1.35);
      animateToProgress(nextTarget, duration, 'power2.inOut');
    },
    [animateToProgress]
  );

  const handleSelectPhotograph = useCallback(
    (index) => {
      if (didDragRef.current) return;
      const current = orbitRef.current.progress;
      const delta = getCircularDelta(index, current, total);
      if (Math.abs(delta) < 0.05) return;
      const nextTarget = Math.round(current + delta);
      const distance = Math.abs(nextTarget - current);
      const duration = clamp(distance * TRANSITION_SECONDS, 0.52, 1.35);
      animateToProgress(nextTarget, duration, 'power2.inOut');
    },
    [animateToProgress, total]
  );

  const handleTogglePause = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepBy(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepBy(-1);
      }
    },
    [stepBy]
  );

  // Smooth horizontal drag & mobile swipe interaction
  const handleStagePointerDown = useCallback(
    (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;

      const startX = event.clientX;
      const startY = event.clientY;
      let startProgress = orbitRef.current.progress;
      let dragActive = false;
      let prevX = startX;
      let prevTime = performance.now();
      let velocityPxPerMs = 0;

      const dragPixelsPerStep = Math.max(150, metricsRef.current.xSide * 0.92);

      const onPointerMove = (moveEvent) => {
        const dx = moveEvent.clientX - startX;
        const dy = moveEvent.clientY - startY;

        if (!dragActive) {
          if (Math.abs(dx) < DRAG_THRESHOLD_PX) return;
          // Preserve vertical page scrolling on touch when gesture is predominantly vertical
          if (Math.abs(dy) > Math.abs(dx) * 1.15) {
            cleanup();
            return;
          }

          dragActive = true;
          didDragRef.current = true;
          isDraggingRef.current = true;
          setIsDragging(true);
          clearAutoplayTimer();

          if (orbitTweenRef.current) {
            orbitTweenRef.current.kill();
            orbitTweenRef.current = null;
          }
          startProgress = orbitRef.current.progress;
        }

        const now = performance.now();
        const dt = Math.max(1, now - prevTime);
        const instantVx = (moveEvent.clientX - prevX) / dt;
        velocityPxPerMs = velocityPxPerMs * 0.4 + instantVx * 0.6;
        prevX = moveEvent.clientX;
        prevTime = now;

        const nextProgress = startProgress - dx / dragPixelsPerStep;
        orbitRef.current.progress = nextProgress;
        targetProgressRef.current = nextProgress;
        applyOrbit(nextProgress);
      };

      const onPointerEnd = () => {
        cleanup();
        if (!dragActive) return;

        isDraggingRef.current = false;
        setIsDragging(false);

        const flickSteps = clamp(Math.round(-velocityPxPerMs * 0.55), -1, 1);
        const snappedTarget = Math.round(orbitRef.current.progress) + flickSteps;
        const remaining = Math.abs(snappedTarget - orbitRef.current.progress);
        const snapDuration = clamp(0.45 + remaining * 0.45, 0.45, 0.95);

        animateToProgress(snappedTarget, snapDuration, 'power3.out');

        if (dragResetTimerRef.current) {
          window.clearTimeout(dragResetTimerRef.current);
        }
        dragResetTimerRef.current = window.setTimeout(() => {
          didDragRef.current = false;
        }, 50);
      };

      const cleanup = () => {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerEnd);
        window.removeEventListener('pointercancel', onPointerEnd);
      };

      didDragRef.current = false;
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerup', onPointerEnd);
      window.addEventListener('pointercancel', onPointerEnd);
    },
    [animateToProgress, applyOrbit, clearAutoplayTimer]
  );

  const currentNumber = String(activeIndex + 1).padStart(2, '0');
  const totalNumber = String(total).padStart(2, '0');
  const currentItem = items[activeIndex];

  return (
    <div
      className="lookbook-exhibition"
      role="region"
      aria-roledescription="circular photographic exhibition"
      aria-label="The Lookbook — 3D Circular Exhibition"
      onKeyDown={handleKeyDown}
    >
      <div
        ref={stageRef}
        className={`lookbook-exhibition__stage ${isDragging ? 'is-dragging' : ''}`}
        style={{
          height: `${metrics.stageHeight}px`,
          perspective: `${PERSPECTIVE_PX}px`,
        }}
        onPointerDown={handleStagePointerDown}
      >
        {items.map((item, idx) => {
          const delta = getCircularDelta(idx, activeIndex, total);
          const isCenter = delta === 0;
          const isSide = Math.abs(delta) === 1;

          return (
            <figure
              key={item.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              className="lookbook-exhibition__item"
              style={itemBoxStyle}
            >
              <button
                type="button"
                className="lookbook-exhibition__card"
                data-cursor={isCenter ? 'image' : undefined}
                tabIndex={isSide ? 0 : -1}
                aria-disabled={isSide ? undefined : 'true'}
                aria-current={isCenter ? 'true' : undefined}
                aria-label={
                  isCenter
                    ? `${item.label} — currently centered`
                    : `Rotate ${item.label} into centre`
                }
                onClick={() => handleSelectPhotograph(idx)}
              >
                <div className="lookbook-exhibition__frame" style={frameBoxStyle}>
                  <img
                    src={item.src}
                    alt={item.alt}
                    width={item.width}
                    height={item.height}
                    className="lookbook-exhibition__img"
                    loading="eager"
                    decoding="sync"
                    draggable={false}
                  />
                  <span
                    ref={(el) => {
                      veilRefs.current[idx] = el;
                    }}
                    className="lookbook-exhibition__veil"
                    aria-hidden="true"
                  />
                </div>
              </button>
            </figure>
          );
        })}
      </div>

      <div className="lookbook-exhibition__controls">
        <button
          type="button"
          className="lookbook-exhibition__arrow lookbook-exhibition__arrow--prev"
          aria-label="Previous look"
          onClick={() => stepBy(-1)}
        >
          <ArrowLeft size={16} strokeWidth={1.35} aria-hidden="true" />
        </button>

        <span className="lookbook-exhibition__counter" aria-hidden="true">
          {currentNumber} / {totalNumber}
        </span>

        <button
          type="button"
          className="lookbook-exhibition__pause"
          aria-pressed={isPaused}
          aria-label={
            isPaused
              ? 'Resume automatic exhibition rotation'
              : 'Pause automatic exhibition rotation'
          }
          title={isPaused ? 'Resume rotation' : 'Pause rotation'}
          onClick={handleTogglePause}
        >
          {isPaused ? (
            <Play size={14} strokeWidth={1.4} aria-hidden="true" />
          ) : (
            <Pause size={14} strokeWidth={1.4} aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          className="lookbook-exhibition__arrow lookbook-exhibition__arrow--next"
          aria-label="Next look"
          onClick={() => stepBy(1)}
        >
          <ArrowRight size={16} strokeWidth={1.35} aria-hidden="true" />
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {currentItem
          ? `${currentItem.label}, ${activeIndex + 1} of ${total}`
          : ''}
      </p>
    </div>
  );
}
