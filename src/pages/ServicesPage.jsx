import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import gsap from 'gsap';
import HangingPortrait from '../components/HangingPortrait/HangingPortrait';
import UnfoldingLookbook from '../components/UnfoldingLookbook/UnfoldingLookbook';
import { ATELIER_SERVICES } from '../constants/services';
import { useBooking } from '../context/useBooking';
import './ServicesPage.css';

export default function ServicesPage() {
  const { openBooking } = useBooking();
  const [selectedId, setSelectedId] = useState(null);
  const [lookbookState, setLookbookState] = useState(null);
  const [pickedUpId, setPickedUpId] = useState(null);

  const pageRef = useRef(null);
  const headerRef = useRef(null);
  const panelRef = useRef(null);
  const sourceCardRef = useRef(null);

  const selectedService =
    ATELIER_SERVICES.find((item) => item.id === selectedId) || null;

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(headerRef.current, { opacity: 1, y: 0 });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          headerRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }
        );
      });
    }, pageRef);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  useLayoutEffect(() => {
    if (!selectedService || !panelRef.current) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reducedMotion) {
      gsap.fromTo(
        panelRef.current,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' }
      );
    }

    panelRef.current.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'nearest',
    });
  }, [selectedService]);

  const handleSelect = useCallback((id, rect, cardEl) => {
    const target = ATELIER_SERVICES.find((item) => item.id === id);
    if (target?.lookbook) {
      setSelectedId(null);
      sourceCardRef.current = cardEl || null;
      setLookbookState({ service: target, sourceRect: rect });
      return;
    }

    setSelectedId((prev) => (prev === id ? null : id));
  }, []);

  const getSourceRect = useCallback(() => {
    if (sourceCardRef.current) {
      return sourceCardRef.current.getBoundingClientRect();
    }
    return lookbookState?.sourceRect || null;
  }, [lookbookState]);

  const handlePickedUpReady = useCallback(() => {
    if (lookbookState?.service?.id) {
      setPickedUpId(lookbookState.service.id);
    }
  }, [lookbookState]);

  const handleCloseComplete = useCallback(() => {
    const returnTarget = sourceCardRef.current;
    setPickedUpId(null);
    setLookbookState(null);
    sourceCardRef.current = null;
    if (returnTarget && typeof returnTarget.focus === 'function') {
      requestAnimationFrame(() => {
        returnTarget.focus({ preventScroll: true });
      });
    }
  }, []);

  return (
    <section
      ref={pageRef}
      className="velve-atelier"
      aria-label="VELVÉ Signature Services"
    >
      <div className="velve-container">
        <header ref={headerRef} className="velve-atelier__header">
          <p className="velve-atelier__eyebrow">OUR SIGNATURE SERVICES</p>
          <h1 className="velve-atelier__heading">
            <span className="velve-atelier__heading-line velve-atelier__heading-line--sm">
              Beauty for
            </span>
            <span className="velve-atelier__heading-line velve-atelier__heading-line--lg">
              Every Occasion
            </span>
          </h1>
        </header>

        <div className="velve-atelier__stage">
          <div className="velve-atelier__rail" aria-hidden="true">
            <span className="velve-atelier__rail-dot velve-atelier__rail-dot--left" />
            <span className="velve-atelier__rail-dot velve-atelier__rail-dot--right" />
          </div>

          {ATELIER_SERVICES.map((service, idx) => (
            <HangingPortrait
              key={service.id}
              service={service}
              index={idx}
              isSelected={selectedId === service.id}
              isPickedUp={pickedUpId === service.id}
              onSelect={handleSelect}
            />
          ))}
        </div>

        {selectedService && (
          <div
            ref={panelRef}
            className="velve-atelier__detail"
            role="region"
            aria-label={`${selectedService.title} Details`}
          >
            <button
              type="button"
              className="velve-atelier__detail-close"
              aria-label="Close service details"
              onClick={() => setSelectedId(null)}
            >
              <X size={18} strokeWidth={1.35} aria-hidden="true" />
            </button>

            <div className="velve-atelier__detail-body">
              <p className="velve-atelier__detail-meta">
                {selectedService.index} — {selectedService.category}
              </p>
              <h2 className="velve-atelier__detail-title">
                {selectedService.title}
              </h2>
              <p className="velve-atelier__detail-summary">
                {selectedService.summary}
              </p>
              <ul className="velve-atelier__detail-list">
                {selectedService.details.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <button
                type="button"
                className="velve-atelier__detail-cta"
                onClick={(e) => openBooking(selectedService.id, e.currentTarget)}
              >
                <span>Book Appointment</span>
                <ArrowRight size={15} strokeWidth={1.35} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        <p className="velve-atelier__closing">
          An artistry for every version of you.
        </p>
      </div>

      {lookbookState && (
        <UnfoldingLookbook
          service={lookbookState.service}
          sourceRect={lookbookState.sourceRect}
          getSourceRect={getSourceRect}
          onPickedUpReady={handlePickedUpReady}
          onCloseComplete={handleCloseComplete}
        />
      )}
    </section>
  );
}
