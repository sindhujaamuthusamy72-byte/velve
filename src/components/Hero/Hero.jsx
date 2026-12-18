import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HERO_MEDIA } from '../../constants/navigation';
import './Hero.css';

gsap.registerPlugin(ScrollTrigger);

// Ensures the dedicated 1.5s mobile cinematic entrance plays only once per page visit
let hasPlayedMobileIntro = false;

export default function Hero() {
  const [tappedProduct, setTappedProduct] = useState(null);

  const sectionRef = useRef(null);
  const eyebrowRef = useRef(null);
  const line1Ref = useRef(null);
  const line2Ref = useRef(null);
  const copyRef = useRef(null);
  const ctaRef = useRef(null);
  const portraitRevealRef = useRef(null);
  const portraitScaleRef = useRef(null);
  const productRefs = useRef([]);
  const tapTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (tapTimerRef.current) {
        window.clearTimeout(tapTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      const productNodes = productRefs.current.filter(Boolean);
      const textNodes = [
        eyebrowRef.current,
        line1Ref.current,
        line2Ref.current,
        copyRef.current,
        ctaRef.current,
      ];

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set([portraitRevealRef.current, ...textNodes, ...productNodes], {
          clearProps: 'all',
          opacity: 1,
          x: 0,
          y: 0,
          yPercent: 0,
          scale: 1,
          clipPath: 'none',
        });
      });

      // Desktop entrance & scroll scaling
      mm.add('(min-width: 1025px) and (prefers-reduced-motion: no-preference)', () => {
        const introTl = gsap.timeline({
          defaults: { ease: 'power3.out' },
        });

        introTl
          .fromTo(
            portraitRevealRef.current,
            {
              opacity: 0,
              x: -24,
              clipPath: 'inset(0% 14% 0% 0%)',
              scale: 1.03,
            },
            {
              opacity: 1,
              x: 0,
              clipPath: 'inset(0% 0% 0% 0%)',
              scale: 1,
              duration: 1.45,
              ease: 'power3.out',
            }
          )
          .fromTo(
            eyebrowRef.current,
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.8 },
            '-=1.05'
          )
          .fromTo(
            [line1Ref.current, line2Ref.current],
            { yPercent: 105, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 1.1,
              stagger: 0.14,
            },
            '-=0.68'
          )
          .fromTo(
            copyRef.current,
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.9, ease: 'power2.out' },
            '-=0.75'
          )
          .fromTo(
            ctaRef.current,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' },
            '-=0.65'
          )
          .fromTo(
            productNodes,
            { opacity: 0, y: 20 },
            {
              opacity: 1,
              y: 0,
              duration: 0.95,
              stagger: 0.1,
              ease: 'power2.out',
            },
            '-=0.6'
          );

        gsap.fromTo(
          portraitScaleRef.current,
          { scale: 1 },
          {
            scale: 1.035,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 1.25,
            },
          }
        );
      });

      // Dedicated mobile & tablet cinematic 1.5s entrance (runs once per page visit)
      mm.add('(max-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        if (hasPlayedMobileIntro) {
          gsap.set([portraitRevealRef.current, ...textNodes, ...productNodes], {
            opacity: 1,
            x: 0,
            y: 0,
            yPercent: 0,
            scale: 1,
            clipPath: 'none',
          });
          return;
        }

        hasPlayedMobileIntro = true;

        gsap.set(portraitRevealRef.current, {
          opacity: 0,
          scale: 1.2,
          y: '7vh',
          transformOrigin: '32% 30%',
        });
        gsap.set([...textNodes, ...productNodes], {
          opacity: 0,
          y: 20,
        });

        const mobileTl = gsap.timeline();

        // First 1.5 seconds: prominent portrait showcase without blocking scroll
        mobileTl
          .to(portraitRevealRef.current, {
            opacity: 1,
            duration: 0.65,
            ease: 'power2.out',
          })
          // After 1.5s total: transition portrait to final mobile position
          .to(
            portraitRevealRef.current,
            {
              scale: 1,
              y: 0,
              duration: 1.15,
              ease: 'power3.out',
            },
            1.5
          )
          // Reveal headline, supporting copy & CTA smoothly upward
          .to(
            textNodes,
            {
              opacity: 1,
              y: 0,
              duration: 0.85,
              stagger: 0.09,
              ease: 'power3.out',
            },
            1.72
          )
          // Simultaneously reveal bottom-left cosmetic products with subtle stagger
          .to(
            productNodes,
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              stagger: 0.08,
              ease: 'power2.out',
            },
            1.72
          );
      });
    }, sectionRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  const handleProductTap = (id) => {
    setTappedProduct(id);
    if (tapTimerRef.current) {
      window.clearTimeout(tapTimerRef.current);
    }
    tapTimerRef.current = window.setTimeout(() => {
      setTappedProduct(null);
    }, 380);
  };

  return (
    <section
      ref={sectionRef}
      className="velve-hero"
      aria-label="VELVÉ Editorial Hero"
    >
      {/* Left seamless transparent-PNG beauty portrait extending cleanly behind top header */}
      <div className="velve-hero__portrait-layer" data-cursor="image">
        <div ref={portraitRevealRef} className="velve-hero__portrait-reveal">
          <div ref={portraitScaleRef} className="velve-hero__portrait-scroll">
            <img
              src={HERO_MEDIA.portrait.src}
              alt={HERO_MEDIA.portrait.alt}
              className="velve-hero__portrait-img"
              loading="eager"
              decoding="async"
            />
          </div>
        </div>
      </div>

      {/* Right editorial text column centered horizontally and vertically */}
      <div className="velve-hero__content-col">
        <div className="velve-hero__text-block">
          <p ref={eyebrowRef} className="velve-hero__eyebrow">
            THE ART OF BEAUTY
          </p>

          <h1 className="velve-hero__headline">
            <span className="velve-hero__line-mask">
              <span
                ref={line1Ref}
                className="velve-hero__line velve-hero__line--italic"
              >
                The Art of
              </span>
            </span>
            <span className="velve-hero__line-mask velve-hero__line-mask--script">
              <span
                ref={line2Ref}
                className="velve-hero__line velve-hero__line--script"
              >
                Makeup
              </span>
            </span>
          </h1>

          <p ref={copyRef} className="velve-hero__copy">
            Thoughtfully crafted looks. Timeless elegance. Beauty that feels
            uniquely yours.
          </p>

          <div ref={ctaRef} className="velve-hero__cta-wrap">
            <Link to="/services" className="velve-hero__cta">
              <span>Explore Our Artistry</span>
              <ArrowRight size={15} strokeWidth={1.35} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* Lower-left / lower-center overlapping luxury cosmetic collection closer to portrait */}
      <div
        className="velve-hero__products-stage"
        aria-label="VELVÉ Cosmetics Collection"
      >
        {HERO_MEDIA.products.map((item, idx) => (
          <div
            key={item.id}
            ref={(el) => {
              productRefs.current[idx] = el;
            }}
            data-cursor="product"
            onClick={() => handleProductTap(item.id)}
            className={`velve-hero__product velve-hero__product--${item.id} ${
              tappedProduct === item.id ? 'is-tapped' : ''
            }`}
          >
            <img
              src={item.src}
              alt={item.alt}
              className="velve-hero__product-img"
              loading="eager"
              decoding="async"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
