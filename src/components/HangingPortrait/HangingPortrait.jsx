import { useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  TILT_PERSPECTIVE_PX,
  usePerspectiveTilt,
} from '../../hooks/usePerspectiveTilt';
import './HangingPortrait.css';

const BRIDLE_HEIGHT_DESKTOP = 42;
const BRIDLE_HEIGHT_MOBILE = 28;

/**
 * Suspended 3D portrait for "The Hanging Atelier".
 * Uses shared 3D perspective tilt while projecting the top bridle corners
 * into 2D SVG coordinates so crimson threads stay attached during tilt.
 */
export default function HangingPortrait({
  service,
  isSelected,
  isPickedUp = false,
  onSelect,
  index,
}) {
  const colRef = useRef(null);
  const pendulumRef = useRef(null);
  const cardRef = useRef(null);
  const svgRef = useRef(null);
  const stemLineRef = useRef(null);
  const leftBridleRef = useRef(null);
  const rightBridleRef = useRef(null);

  const pendulumTweenRef = useRef(null);
  const interactingRef = useRef(false);
  const wasPickedUpRef = useRef(false);

  const getGeometry = useCallback(() => {
    const colEl = colRef.current;
    const cardEl = cardRef.current;
    if (!colEl || !cardEl) return null;

    const isMobile = window.matchMedia('(max-width: 900px)').matches;
    const stemH = isMobile ? service.mobileStem : service.desktopStem;
    const bridleH = isMobile ? BRIDLE_HEIGHT_MOBILE : BRIDLE_HEIGHT_DESKTOP;
    const w = cardEl.offsetWidth;
    const h = cardEl.offsetHeight;

    return { stemH, bridleH, w, h };
  }, [service.desktopStem, service.mobileStem]);

  const syncThreadsFromTilt = useCallback(
    (tiltState) => {
      const svgEl = svgRef.current;
      const stemEl = stemLineRef.current;
      const leftEl = leftBridleRef.current;
      const rightEl = rightBridleRef.current;
      const geo = getGeometry();
      if (!svgEl || !stemEl || !leftEl || !rightEl || !geo) return;

      const { stemH, bridleH, w, h } = geo;
      const { rx, ry, tz } = tiltState;

      const totalH = stemH + bridleH + h;
      svgEl.setAttribute(
        'viewBox',
        `0 0 ${Math.max(1, w)} ${Math.max(1, totalH)}`
      );

      const cx = w / 2;
      const cy = stemH + bridleH + h / 2;

      stemEl.setAttribute('x1', cx.toFixed(1));
      stemEl.setAttribute('y1', '0');
      stemEl.setAttribute('x2', cx.toFixed(1));
      stemEl.setAttribute('y2', stemH.toFixed(1));

      const radX = (rx * Math.PI) / 180;
      const radY = (ry * Math.PI) / 180;
      const cosX = Math.cos(radX);
      const sinX = Math.sin(radX);
      const cosY = Math.cos(radY);
      const sinY = Math.sin(radY);

      const projectTopPoint = (lx) => {
        const ly = -h / 2;
        const x1 = lx * cosY;
        const y1 = ly;
        const z1 = -lx * sinY;

        const x2 = x1;
        const y2 = y1 * cosX - z1 * sinX;
        const z2 = y1 * sinX + z1 * cosX;

        const z3 = z2 + tz;
        const scale =
          TILT_PERSPECTIVE_PX / Math.max(120, TILT_PERSPECTIVE_PX - z3);

        return {
          x: cx + x2 * scale,
          y: cy + y2 * scale,
        };
      };

      const leftCorner = projectTopPoint(-w * 0.41);
      const rightCorner = projectTopPoint(w * 0.41);

      leftEl.setAttribute('x1', cx.toFixed(1));
      leftEl.setAttribute('y1', stemH.toFixed(1));
      leftEl.setAttribute('x2', leftCorner.x.toFixed(1));
      leftEl.setAttribute('y2', leftCorner.y.toFixed(1));

      rightEl.setAttribute('x1', cx.toFixed(1));
      rightEl.setAttribute('y1', stemH.toFixed(1));
      rightEl.setAttribute('x2', rightCorner.x.toFixed(1));
      rightEl.setAttribute('y2', rightCorner.y.toFixed(1));
    },
    [getGeometry]
  );

  const pausePendulum = useCallback(() => {
    if (interactingRef.current) return;
    interactingRef.current = true;
    pendulumTweenRef.current?.pause();
    if (pendulumRef.current) {
      gsap.to(pendulumRef.current, {
        rotation: 0,
        duration: 0.35,
        ease: 'power2.out',
      });
    }
  }, []);

  const resumePendulum = useCallback(() => {
    interactingRef.current = false;
    if (pendulumTweenRef.current && !isPickedUp) {
      pendulumTweenRef.current.progress(0.5).resume();
    }
  }, [isPickedUp]);

  const {
    tiltStateRef,
    resetTilt,
    consumeWasDrag,
    handlers: tiltHandlers,
  } = usePerspectiveTilt({
    cardRef,
    disabled: isPickedUp,
    onTiltUpdate: syncThreadsFromTilt,
    onInteractStart: pausePendulum,
    onInteractEnd: resumePendulum,
  });

  useEffect(() => {
    syncThreadsFromTilt(tiltStateRef.current);

    const ro = new ResizeObserver(() => {
      syncThreadsFromTilt(tiltStateRef.current);
    });
    if (colRef.current) ro.observe(colRef.current);
    if (cardRef.current) ro.observe(cardRef.current);

    return () => ro.disconnect();
  }, [syncThreadsFromTilt, tiltStateRef]);

  // Entrance descending animation + subtle idle pendulum
  useEffect(() => {
    const colEl = colRef.current;
    const pendEl = pendulumRef.current;
    if (!colEl || !pendEl) return undefined;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(colEl, { opacity: 1, y: 0 });
        gsap.set(pendEl, { rotation: 0 });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          colEl,
          { opacity: 0, y: -44 },
          {
            opacity: 1,
            y: 0,
            duration: 1.1,
            delay: 0.14 * index,
            ease: 'power3.out',
          }
        );

        gsap.set(pendEl, {
          rotation: -service.pendulumAngle,
          transformOrigin: '50% 0px',
        });

        pendulumTweenRef.current = gsap.to(pendEl, {
          rotation: service.pendulumAngle,
          duration: service.pendulumDuration,
          delay: service.pendulumDelay,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });
      });
    }, colRef);

    return () => {
      pendulumTweenRef.current?.kill();
      ctx.revert();
      mm.revert();
    };
  }, [index, service.pendulumAngle, service.pendulumDelay, service.pendulumDuration]);

  // Fade suspension threads & pause pendulum only when picked up state transitions
  useEffect(() => {
    const svgEl = svgRef.current;
    const pendEl = pendulumRef.current;
    if (!svgEl || !pendEl) return;

    if (isPickedUp) {
      wasPickedUpRef.current = true;
      resetTilt(true);
      pendulumTweenRef.current?.pause();
      gsap.set(pendEl, { rotation: 0 });
      gsap.to(svgEl, {
        opacity: 0,
        duration: 0.3,
        ease: 'power2.out',
      });
    } else if (wasPickedUpRef.current) {
      wasPickedUpRef.current = false;
      gsap.to(svgEl, {
        opacity: 1,
        duration: 0.45,
        ease: 'power2.out',
        onComplete: () => {
          if (pendulumTweenRef.current && !interactingRef.current) {
            pendulumTweenRef.current.progress(0.5).resume();
          }
        },
      });
    }
  }, [isPickedUp, resetTilt]);

  const handleClick = () => {
    if (consumeWasDrag() || isPickedUp) return;
    const rect = cardRef.current?.getBoundingClientRect();
    onSelect(service.id, rect || null, cardRef.current);
  };

  return (
    <article
      ref={colRef}
      className={`velve-hanging ${isSelected ? 'is-selected' : ''} ${
        isPickedUp ? 'is-picked-up' : ''
      }`}
      style={{
        '--stem-desktop': `${service.desktopStem}px`,
        '--stem-mobile': `${service.mobileStem}px`,
      }}
    >
      <div ref={pendulumRef} className="velve-hanging__pendulum">
        <svg
          ref={svgRef}
          className="velve-hanging__threads"
          aria-hidden="true"
        >
          <line
            ref={stemLineRef}
            stroke="var(--color-crimson)"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <line
            ref={leftBridleRef}
            stroke="var(--color-crimson)"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <line
            ref={rightBridleRef}
            stroke="var(--color-crimson)"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
        </svg>

        <div className="velve-hanging__perspective">
          <button
            ref={cardRef}
            type="button"
            data-cursor="image"
            aria-expanded={isSelected || isPickedUp}
            aria-label={`Explore ${service.title}`}
            className="velve-hanging__card"
            onPointerEnter={tiltHandlers.onPointerEnter}
            onPointerDown={tiltHandlers.onPointerDown}
            onPointerMove={tiltHandlers.onPointerMove}
            onPointerUp={tiltHandlers.onPointerUp}
            onPointerCancel={tiltHandlers.onPointerCancel}
            onPointerLeave={tiltHandlers.onPointerLeave}
            onClick={handleClick}
          >
            <img
              src={service.src}
              alt={service.alt}
              className="velve-hanging__img"
              style={{ objectPosition: service.objectPosition || 'center 18%' }}
              loading="eager"
              decoding="async"
              onLoad={() => syncThreadsFromTilt(tiltStateRef.current)}
            />
          </button>
        </div>

        <h2 className="velve-hanging__label">{service.title}</h2>
      </div>
    </article>
  );
}
