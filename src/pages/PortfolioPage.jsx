import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import CircularLookbook from '../components/CircularLookbook/CircularLookbook';
import { LOOKBOOK_PHOTOGRAPHS } from '../constants/lookbook';
import './PortfolioPage.css';

export default function PortfolioPage() {
  const pageRef = useRef(null);
  const headerRef = useRef(null);
  const taglineRef = useRef(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set([headerRef.current, taglineRef.current], {
          opacity: 1,
          y: 0,
        });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          headerRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out' }
        );
        gsap.fromTo(
          taglineRef.current,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.8, delay: 0.15, ease: 'power3.out' }
        );
      });
    }, pageRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={pageRef}
      className="velve-portfolio"
      aria-label="VELVÉ Portfolio — The Lookbook"
    >
      <header ref={headerRef} className="velve-portfolio__header">
        <p className="velve-portfolio__eyebrow">THE PORTFOLIO</p>
        <h1 className="velve-portfolio__heading">The Lookbook</h1>
      </header>

      <div className="velve-portfolio__exhibition">
        <CircularLookbook items={LOOKBOOK_PHOTOGRAPHS} />
      </div>

      <p ref={taglineRef} className="velve-portfolio__tagline">
        Every face. A different story.
      </p>
    </section>
  );
}
