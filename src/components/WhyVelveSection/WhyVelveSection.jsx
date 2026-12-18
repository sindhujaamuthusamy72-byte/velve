import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './WhyVelveSection.css';

gsap.registerPlugin(ScrollTrigger);

function DiamondIcon() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="velve-why__promise-icon"
      aria-hidden="true"
    >
      <path d="M6 4h12l4 5.5L12 20 2 9.5 6 4Z" />
      <path d="M2 9.5h20" />
      <path d="M12 20 8.5 9.5 12 4l3.5 5.5L12 20Z" />
    </svg>
  );
}

function SparkleIcon() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="velve-why__promise-icon"
      aria-hidden="true"
    >
      <path d="M11 3.5c.4 4.2 1.8 5.6 6 6-4.2.4-5.6 1.8-6 6-.4-4.2-1.8-5.6-6-6 4.2-.4 5.6-1.8 6-6Z" />
      <path d="M18.5 15.5c.2 1.7.8 2.3 2.5 2.5-1.7.2-2.3.8-2.5 2.5-.2-1.7-.8-2.3-2.5-2.5 1.7-.2 2.3-.8 2.5-2.5Z" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="velve-why__promise-icon"
      aria-hidden="true"
    >
      <path d="M12 20.2s-7.5-4.7-9.2-9.2C1.6 7.9 3.7 4.8 7 4.5c2-.2 3.8.8 5 2.5 1.2-1.7 3-2.7 5-2.5 3.3.3 5.4 3.4 4.2 6.5-1.7 4.5-9.2 9.2-9.2 9.2Z" />
    </svg>
  );
}

const PROMISES = [
  {
    id: 'quality',
    title: 'Uncompromising Quality',
    subtitle: 'Luxury in every detail.',
    Icon: DiamondIcon,
  },
  {
    id: 'artistry',
    title: 'Personalized Artistry',
    subtitle: 'Beauty uniquely yours.',
    Icon: SparkleIcon,
  },
  {
    id: 'care',
    title: 'Care Beyond Beauty',
    subtitle: 'Thoughtfulness in every touch.',
    Icon: HeartIcon,
  },
];

export default function WhyVelveSection() {
  const [activePromiseId, setActivePromiseId] = useState(null);

  const sectionRef = useRef(null);
  const eyebrowRef = useRef(null);
  const stageRef = useRef(null);
  const bottleRef = useRef(null);
  const headingRef = useRef(null);
  const lineRefs = useRef([]);
  const promiseRefs = useRef([]);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      const lineNodes = lineRefs.current.filter(Boolean);
      const promiseNodes = promiseRefs.current.filter(Boolean);
      const copyNodes = [headingRef.current, ...lineNodes].filter(Boolean);

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set([eyebrowRef.current, bottleRef.current, ...copyNodes, ...promiseNodes], {
          clearProps: 'all',
          opacity: 1,
          x: 0,
          y: 0,
        });
      });

      // Desktop sequence (~2.75s total, plays once):
      // Descend into centre -> brief pause -> glide left while revealing copy on right -> reveal 3 promise boxes
      mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
        const stageEl = stageRef.current;
        const bottleEl = bottleRef.current;
        if (!stageEl || !bottleEl) return;

        const stageRect = stageEl.getBoundingClientRect();
        const bottleRect = bottleEl.getBoundingClientRect();
        const centerOffsetX =
          stageRect.left +
          stageRect.width / 2 -
          (bottleRect.left + bottleRect.width / 2);

        gsap.set(eyebrowRef.current, { opacity: 0, y: 10 });
        gsap.set(bottleEl, { x: centerOffsetX, y: -52, opacity: 0 });
        gsap.set(copyNodes, { opacity: 0, y: 14 });
        gsap.set(promiseNodes, { opacity: 0, y: 14 });

        const rect = sectionRef.current?.getBoundingClientRect();
        const alreadyInView = rect ? rect.top < window.innerHeight * 0.92 : true;

        const tl = gsap.timeline(
          alreadyInView
            ? {}
            : {
                scrollTrigger: {
                  trigger: sectionRef.current,
                  start: 'top 92%',
                  once: true,
                },
              }
        );

        tl.to(eyebrowRef.current, {
          opacity: 1,
          y: 0,
          duration: 0.5,
          ease: 'power2.out',
        })
          .to(
            bottleEl,
            {
              y: 0,
              opacity: 1,
              duration: 0.85,
              ease: 'power3.out',
            },
            0.05
          )
          .to(
            bottleEl,
            {
              x: 0,
              duration: 1.0,
              ease: 'power3.inOut',
            },
            1.2
          )
          .to(
            copyNodes,
            {
              opacity: 1,
              y: 0,
              duration: 0.72,
              stagger: 0.1,
              ease: 'power3.out',
            },
            1.42
          )
          .to(
            promiseNodes,
            {
              opacity: 1,
              y: 0,
              duration: 0.52,
              stagger: 0.1,
              ease: 'power2.out',
            },
            2.18
          );
      });

      // Mobile sequence: perfume descends gently and stays centred above copy and promise boxes
      mm.add('(max-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.set(eyebrowRef.current, { opacity: 0, y: 10 });
        gsap.set(bottleRef.current, { x: 0, y: -38, opacity: 0 });
        gsap.set(copyNodes, { opacity: 0, y: 14 });
        gsap.set(promiseNodes, { opacity: 0, y: 14 });

        const rect = sectionRef.current?.getBoundingClientRect();
        const alreadyInView = rect ? rect.top < window.innerHeight * 0.92 : true;

        const tl = gsap.timeline(
          alreadyInView
            ? {}
            : {
                scrollTrigger: {
                  trigger: sectionRef.current,
                  start: 'top 92%',
                  once: true,
                },
              }
        );

        tl.to(eyebrowRef.current, {
          opacity: 1,
          y: 0,
          duration: 0.5,
          ease: 'power2.out',
        })
          .to(
            bottleRef.current,
            {
              y: 0,
              opacity: 1,
              duration: 0.85,
              ease: 'power3.out',
            },
            0.05
          )
          .to(
            copyNodes,
            {
              opacity: 1,
              y: 0,
              duration: 0.68,
              stagger: 0.1,
              ease: 'power3.out',
            },
            0.72
          )
          .to(
            promiseNodes,
            {
              opacity: 1,
              y: 0,
              duration: 0.5,
              stagger: 0.1,
              ease: 'power2.out',
            },
            1.3
          );
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  const handlePromiseTouchToggle = (id) => {
    setActivePromiseId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      ref={sectionRef}
      className="velve-why"
      aria-label="Why VELVÉ — A little gift, with love"
    >
      <div className="velve-container velve-why__inner">
        <div className="velve-why__upper">
          <p ref={eyebrowRef} className="velve-why__eyebrow">
            WHY VELVÉ
          </p>

          <div ref={stageRef} className="velve-why__stage">
            <div className="velve-why__bottle-col">
              <div ref={bottleRef} className="velve-why__bottle-wrap" data-cursor="image">
                <img
                  src="/images/why-velve/crimson-veil.png"
                  alt="Crimson Veil by VELVÉ — luxury crimson glass fragrance bottle with metallic gold cap draped in flowing translucent red silk"
                  width={747}
                  height={750}
                  className="velve-why__bottle-img"
                  loading="eager"
                  decoding="async"
                  draggable={false}
                />
              </div>
            </div>

            <div className="velve-why__copy-col">
              <h1 ref={headingRef} className="velve-why__heading">
                A little gift, with love.
              </h1>

              <div className="velve-why__lines">
                <p
                  ref={(el) => {
                    lineRefs.current[0] = el;
                  }}
                  className="velve-why__line"
                >
                  Every order deserves a little extra luxury.
                </p>
                <p
                  ref={(el) => {
                    lineRefs.current[1] = el;
                  }}
                  className="velve-why__line"
                >
                  Discover our signature fragrance, gifted with every purchase.
                </p>
                <p
                  ref={(el) => {
                    lineRefs.current[2] = el;
                  }}
                  className="velve-why__line"
                >
                  Our way of making beauty even more personal.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="velve-why__lower">
          <div className="velve-why__promises">
            {PROMISES.map((promise, idx) => {
              const IconComponent = promise.Icon;
              const isActive = activePromiseId === promise.id;
              return (
                <button
                  key={promise.id}
                  ref={(el) => {
                    promiseRefs.current[idx] = el;
                  }}
                  type="button"
                  aria-pressed={isActive}
                  className={`velve-why__promise ${isActive ? 'is-active' : ''}`}
                  onClick={() => handlePromiseTouchToggle(promise.id)}
                  onPointerLeave={(e) => {
                    if (e.pointerType === 'mouse' && activePromiseId === promise.id) {
                      setActivePromiseId(null);
                    }
                  }}
                >
                  <IconComponent />
                  <h2 className="velve-why__promise-title">{promise.title}</h2>
                  <p className="velve-why__promise-sub">{promise.subtitle}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
