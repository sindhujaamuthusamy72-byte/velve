import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import gsap from 'gsap';
import CrimsonSilhouette from '../components/CrimsonSilhouette/CrimsonSilhouette';
import CrimsonRibbonTimeline from '../components/CrimsonRibbonTimeline/CrimsonRibbonTimeline';
import { FOUNDER_SILHOUETTE } from '../constants/silhouettes';
import './AboutPage.css';

export default function AboutPage() {
  const pageRef = useRef(null);
  const portraitRef = useRef(null);
  const storyRefs = useRef([]);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      const storyNodes = storyRefs.current.filter(Boolean);

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set([portraitRef.current, ...storyNodes], {
          clearProps: 'all',
          opacity: 1,
          y: 0,
        });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const introTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        introTl
          .fromTo(
            portraitRef.current,
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, duration: 1.05 }
          )
          .fromTo(
            storyNodes,
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.85, stagger: 0.1 },
            '-=0.7'
          );
      });
    }, pageRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  return (
    <div ref={pageRef} className="velve-about-page">
      {/* Founder Editorial Section */}
      <section className="velve-about" aria-label="Founder Story">
        <div className="velve-container velve-about__grid">
          <div ref={portraitRef} className="velve-about__portrait-col">
            <CrimsonSilhouette
              src={FOUNDER_SILHOUETTE.src}
              alt={FOUNDER_SILHOUETTE.alt}
              viewBox={FOUNDER_SILHOUETTE.viewBox}
              silhouettePath={FOUNDER_SILHOUETTE.path}
              strokeWidth={3.5}
              className="velve-about__silhouette"
            />
          </div>

          <div className="velve-about__story-col">
            <p
              ref={(el) => {
                storyRefs.current[0] = el;
              }}
              className="velve-about__eyebrow"
            >
              THE WOMAN BEHIND VELVÉ
            </p>

            <h1
              ref={(el) => {
                storyRefs.current[1] = el;
              }}
              className="velve-about__name"
            >
              Mira Laurent
            </h1>

            <p
              ref={(el) => {
                storyRefs.current[2] = el;
              }}
              className="velve-about__designation"
            >
              Founder &amp; Creative Makeup Artist
            </p>

            <blockquote
              ref={(el) => {
                storyRefs.current[3] = el;
              }}
              className="velve-about__quote"
            >
              “Beauty isn&apos;t about becoming someone else. It&apos;s about
              becoming more yourself.”
            </blockquote>

            <p
              ref={(el) => {
                storyRefs.current[4] = el;
              }}
              className="velve-about__story"
            >
              VELVÉ was born from Mira&apos;s passion for artistry, individuality
              and timeless elegance. Every look celebrates the beauty that
              already exists within you.
            </p>

            <div
              ref={(el) => {
                storyRefs.current[5] = el;
              }}
              className="velve-about__actions"
            >
              <Link to="/services" className="velve-about__cta">
                <span>Explore Our Artistry</span>
                <ArrowRight size={15} strokeWidth={1.35} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Flowing Crimson Ribbon Timeline */}
      <CrimsonRibbonTimeline />
    </div>
  );
}
