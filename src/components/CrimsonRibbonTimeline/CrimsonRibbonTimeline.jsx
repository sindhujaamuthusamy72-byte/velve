import { useLayoutEffect, useId, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './CrimsonRibbonTimeline.css';

gsap.registerPlugin(ScrollTrigger);

const CHAPTERS = [
  {
    year: '2016',
    title: 'The Spark',
    description: 'A passion for beauty. The birth of VELVÉ.',
    position: 'above',
    progressThreshold: 0.125,
    hPoint: { xPct: 12.5, yPct: 33.8 },
    vPoint: { xPct: 65.8, yPct: 11.4 },
  },
  {
    year: '2019',
    title: 'The Art',
    description: 'Finding beauty in individuality.',
    position: 'below',
    progressThreshold: 0.375,
    hPoint: { xPct: 37.5, yPct: 69.5 },
    vPoint: { xPct: 34.2, yPct: 36.4 },
  },
  {
    year: '2022',
    title: 'The Evolution',
    description: 'From artistry to curated cosmetics.',
    position: 'above',
    progressThreshold: 0.625,
    hPoint: { xPct: 62.5, yPct: 33.8 },
    vPoint: { xPct: 65.8, yPct: 61.4 },
  },
  {
    year: '2026',
    title: 'The Vision',
    description: 'A decade of celebrating timeless beauty.',
    position: 'below',
    progressThreshold: 0.875,
    hPoint: { xPct: 87.5, yPct: 69.5 },
    vPoint: { xPct: 34.2, yPct: 86.4 },
  },
];

/**
 * Generates a closed variable-width silk ribbon SVG path + secondary inner silk fold line
 * from a parameterized centerline curve f(t).
 */
function buildSilkRibbon(steps, sampleFn, widthFn) {
  const topPts = [];
  const botPts = [];
  const foldPts = [];

  const dt = 0.002;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const [x, y] = sampleFn(t);
    const [x1, y1] = sampleFn(Math.min(1, t + dt));
    const [x0, y0] = sampleFn(Math.max(0, t - dt));
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;

    const hw = widthFn(t);
    topPts.push([x + nx * hw, y + ny * hw]);
    botPts.push([x - nx * hw, y - ny * hw]);
    foldPts.push([x + nx * hw * 0.28, y + ny * hw * 0.28]);
  }

  const fmt = ([px, py]) => `${px.toFixed(1)} ${py.toFixed(1)}`;
  const ribbonPath =
    `M ${fmt(topPts[0])} ` +
    topPts.slice(1).map((p) => `L ${fmt(p)}`).join(' ') +
    ' ' +
    botPts
      .slice()
      .reverse()
      .map((p) => `L ${fmt(p)}`)
      .join(' ') +
    ' Z';

  const foldPath = `M ${fmt(foldPts[0])} ` + foldPts.slice(1).map((p) => `L ${fmt(p)}`).join(' ');

  return { ribbonPath, foldPath };
}

// Horizontal Desktop Ribbon (viewBox: 0 0 1200 170)
// Passes directly through (150, 57.5), (450, 118.2), (750, 57.5), (1050, 118.2)
const H_RIBBON = buildSilkRibbon(
  140,
  (t) => {
    const x = t * 1200;
    const y = 88 - 39 * Math.sin(((x - 65) / 300) * Math.PI);
    return [x, y];
  },
  (t) => 6.4 + 3.1 * Math.sin(t * Math.PI * 3.2) + 1.4 * Math.cos(t * Math.PI * 5.0)
);

// Vertical Mobile Ribbon (viewBox: 0 0 84 560)
// Passes directly through (55.3, 64), (28.7, 204), (55.3, 344), (28.7, 484)
const V_RIBBON = buildSilkRibbon(
  120,
  (t) => {
    const y = t * 560;
    const x = 42 + 16 * Math.sin(((y - 20) / 140) * Math.PI);
    return [x, y];
  },
  (t) => 4.8 + 2.2 * Math.sin(t * Math.PI * 3.5) + 0.9 * Math.cos(t * Math.PI * 5.0)
);

export default function CrimsonRibbonTimeline() {
  const uid = useId().replace(/:/g, '');
  const clipHId = `velve-ribbon-clip-h-${uid}`;
  const clipVId = `velve-ribbon-clip-v-${uid}`;

  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const clipRectHRef = useRef(null);
  const clipRectVRef = useRef(null);
  const chapterRefs = useRef([]);
  const markerRefs = useRef([]);
  const mobChapterRefs = useRef([]);
  const mobMarkerRefs = useRef([]);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      const chapters = chapterRefs.current.filter(Boolean);
      const markers = markerRefs.current.filter(Boolean);
      const mobChapters = mobChapterRefs.current.filter(Boolean);
      const mobMarkers = mobMarkerRefs.current.filter(Boolean);

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(clipRectHRef.current, { attr: { width: 1200 } });
        gsap.set(clipRectVRef.current, { attr: { height: 560 } });
        gsap.set(
          [
            headerRef.current,
            ...chapters,
            ...markers,
            ...mobChapters,
            ...mobMarkers,
          ],
          {
            clearProps: 'all',
            opacity: 1,
            y: 0,
            scale: 1,
          }
        );
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          headerRef.current,
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      // Desktop horizontal scroll-driven ribbon + milestone-synchronized reveals
      mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
        const revealed = [false, false, false, false];
        gsap.set(chapters, { opacity: 0, y: 14 });
        gsap.set(markers, { opacity: 0, scale: 0.6 });
        gsap.set(clipRectHRef.current, { attr: { width: 0 } });

        const revealMilestone = (idx) => {
          if (revealed[idx]) return;
          revealed[idx] = true;
          if (markers[idx]) {
            gsap.to(markers[idx], {
              opacity: 1,
              scale: 1,
              duration: 0.55,
              ease: 'power2.out',
            });
          }
          if (chapters[idx]) {
            gsap.to(chapters[idx], {
              opacity: 1,
              y: 0,
              duration: 0.75,
              ease: 'power3.out',
            });
          }
        };

        gsap.to(clipRectHRef.current, {
          attr: { width: 1200 },
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 82%',
            end: 'bottom 94%',
            scrub: 0.85,
            onUpdate: (self) => {
              CHAPTERS.forEach((ch, idx) => {
                if (self.progress >= ch.progressThreshold * 0.88) {
                  revealMilestone(idx);
                }
              });
            },
          },
        });
      });

      // Mobile vertical scroll-driven ribbon + sequential chapter reveals
      mm.add('(max-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
        const revealed = [false, false, false, false];
        gsap.set(mobChapters, { opacity: 0, y: 14 });
        gsap.set(mobMarkers, { opacity: 0, scale: 0.6 });
        gsap.set(clipRectVRef.current, { attr: { height: 0 } });

        const revealMilestone = (idx) => {
          if (revealed[idx]) return;
          revealed[idx] = true;
          if (mobMarkers[idx]) {
            gsap.to(mobMarkers[idx], {
              opacity: 1,
              scale: 1,
              duration: 0.5,
              ease: 'power2.out',
            });
          }
          if (mobChapters[idx]) {
            gsap.to(mobChapters[idx], {
              opacity: 1,
              y: 0,
              duration: 0.7,
              ease: 'power3.out',
            });
          }
        };

        gsap.to(clipRectVRef.current, {
          attr: { height: 560 },
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 82%',
            end: 'bottom 94%',
            scrub: 0.85,
            onUpdate: (self) => {
              CHAPTERS.forEach((ch, idx) => {
                if (self.progress >= ch.progressThreshold * 0.85) {
                  revealMilestone(idx);
                }
              });
            },
          },
        });
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="velve-ribbon-section"
      aria-label="A Decade of Beauty — 2016 to 2026"
    >
      <div className="velve-container">
        <header ref={headerRef} className="velve-ribbon-section__header">
          <h2 className="velve-ribbon-section__heading">A Decade of Beauty</h2>
          <p className="velve-ribbon-section__subtitle">2016 — 2026</p>
        </header>

        {/* Desktop Alternating Horizontal Ribbon */}
        <div className="velve-ribbon-desktop">
          <div className="velve-ribbon-desktop__canvas">
            <svg
              className="velve-ribbon-desktop__svg"
              viewBox="0 0 1200 170"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <clipPath id={clipHId}>
                  <rect ref={clipRectHRef} x="0" y="0" width="0" height="170" />
                </clipPath>
              </defs>
              <g clipPath={`url(#${clipHId})`}>
                <path d={H_RIBBON.ribbonPath} fill="var(--color-crimson)" />
                <path
                  d={H_RIBBON.foldPath}
                  fill="none"
                  stroke="var(--color-ivory)"
                  strokeOpacity="0.24"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </g>
            </svg>

            {CHAPTERS.map((chapter, idx) => (
              <div
                key={chapter.year}
                ref={(el) => {
                  chapterRefs.current[idx] = el;
                }}
                className={`velve-ribbon-item velve-ribbon-item--${chapter.position}`}
                style={{
                  '--mx': `${chapter.hPoint.xPct}%`,
                  '--my': `${chapter.hPoint.yPct}%`,
                }}
              >
                <span
                  ref={(el) => {
                    markerRefs.current[idx] = el;
                  }}
                  className="velve-ribbon-item__marker"
                  aria-hidden="true"
                />

                <div className="velve-ribbon-item__content">
                  <p className="velve-ribbon-item__year">{chapter.year}</p>
                  <h3 className="velve-ribbon-item__title">{chapter.title}</h3>
                  <p className="velve-ribbon-item__text">
                    {chapter.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Mobile Vertical Flowing Ribbon */}
        <div className="velve-ribbon-mobile">
          <svg
            className="velve-ribbon-mobile__svg"
            viewBox="0 0 84 560"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <clipPath id={clipVId}>
                <rect ref={clipRectVRef} x="0" y="0" width="84" height="0" />
              </clipPath>
            </defs>
            <g clipPath={`url(#${clipVId})`}>
              <path d={V_RIBBON.ribbonPath} fill="var(--color-crimson)" />
              <path
                d={V_RIBBON.foldPath}
                fill="none"
                stroke="var(--color-ivory)"
                strokeOpacity="0.24"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </g>
          </svg>

          <ol className="velve-ribbon-mobile__list">
            {CHAPTERS.map((chapter, idx) => (
              <li
                key={`mob-${chapter.year}`}
                ref={(el) => {
                  mobChapterRefs.current[idx] = el;
                }}
                className="velve-ribbon-mobile__item"
              >
                <span
                  ref={(el) => {
                    mobMarkerRefs.current[idx] = el;
                  }}
                  className="velve-ribbon-mobile__marker"
                  style={{ left: `${(chapter.vPoint.xPct / 100) * 64}px` }}
                  aria-hidden="true"
                />
                <div className="velve-ribbon-mobile__content">
                  <p className="velve-ribbon-item__year">{chapter.year}</p>
                  <h3 className="velve-ribbon-item__title">{chapter.title}</h3>
                  <p className="velve-ribbon-item__text">
                    {chapter.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
