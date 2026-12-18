import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import './CrimsonSilhouette.css';

const WAVE_COUNT = 5;
const CYCLE_DURATION = 3.5;
const WAVE_STAGGER = CYCLE_DURATION / WAVE_COUNT;

/**
 * Reusable portrait wrapper featuring the continuous "Crimson Aura" effect:
 * five evenly staggered, 3.5px signature-red silhouette waves radiating softly
 * behind a completely stationary transparent portrait.
 */
export default function CrimsonSilhouette({
  src,
  alt,
  viewBox,
  silhouettePath,
  strokeWidth = 3.5,
  className = '',
  ariaLabel,
}) {
  const rootRef = useRef(null);
  const waveRefs = useRef([]);

  useEffect(() => {
    const rootEl = rootRef.current;
    const waves = waveRefs.current.filter(Boolean);
    if (!rootEl || !waves.length) return undefined;

    const mm = gsap.matchMedia();
    const timelines = [];
    let isInViewport = true;

    const syncPlayback = () => {
      const shouldPlay = isInViewport && !document.hidden;
      timelines.forEach((tl) => {
        if (shouldPlay) {
          tl.play();
        } else {
          tl.pause();
        }
      });
    };

    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(waves[0], {
          scale: 1.03,
          opacity: 0.28,
          transformOrigin: '50% 65%',
        });
        gsap.set(waves.slice(1), { opacity: 0 });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        waves.forEach((waveEl, index) => {
          gsap.set(waveEl, {
            scale: 1.005,
            opacity: 0,
            transformOrigin: '50% 65%',
          });

          const tl = gsap.timeline({ repeat: -1 });

          tl.to(waveEl, {
            opacity: 0.48,
            scale: 1.024,
            duration: 0.65,
            ease: 'sine.out',
          }).to(waveEl, {
            opacity: 0,
            scale: 1.096,
            duration: CYCLE_DURATION - 0.65,
            ease: 'power1.out',
          });

          // Pre-seed all 5 waves evenly across the 3.5s cycle so multiple waves radiate immediately
          tl.progress((index * WAVE_STAGGER) / CYCLE_DURATION);
          timelines.push(tl);
        });

        syncPlayback();
      });
    }, rootRef);

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInViewport = entry.isIntersecting;
        syncPlayback();
      },
      { threshold: 0.05 }
    );
    observer.observe(rootEl);

    document.addEventListener('visibilitychange', syncPlayback);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      ctx.revert();
      mm.revert();
    };
  }, [silhouettePath]);

  return (
    <figure
      ref={rootRef}
      data-cursor="image"
      aria-label={ariaLabel || alt}
      className={`crimson-silhouette ${className}`}
    >
      <div className="crimson-silhouette__stage">
        <svg
          className="crimson-silhouette__svg"
          viewBox={viewBox}
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
        >
          {Array.from({ length: WAVE_COUNT }).map((_, index) => (
            <path
              key={index}
              ref={(el) => {
                waveRefs.current[index] = el;
              }}
              d={silhouettePath}
              fill="none"
              stroke="var(--color-crimson)"
              strokeWidth={strokeWidth}
              vectorEffect="non-scaling-stroke"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </svg>

        <img
          src={src}
          alt={alt}
          className="crimson-silhouette__img"
          loading="eager"
          decoding="async"
        />
      </div>
    </figure>
  );
}
