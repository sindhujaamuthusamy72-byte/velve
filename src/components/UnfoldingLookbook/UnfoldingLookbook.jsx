import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { useBooking } from '../../context/useBooking';
import { usePerspectiveTilt } from '../../hooks/usePerspectiveTilt';
import './UnfoldingLookbook.css';

gsap.registerPlugin(Flip);

function LookbookCard({
  item,
  isCenter,
  disabled,
  onSelect,
  registerTile,
  slotIndex,
  onTiltHandle,
}) {
  const cardRef = useRef(null);

  const { resetTilt, consumeWasDrag, handlers } = usePerspectiveTilt({
    cardRef,
    disabled,
  });

  useEffect(() => {
    onTiltHandle?.(item.id, resetTilt);
    return () => onTiltHandle?.(item.id, null);
  }, [item.id, onTiltHandle, resetTilt]);

  const handleClick = () => {
    if (disabled || isCenter || consumeWasDrag()) return;
    onSelect(slotIndex);
  };

  return (
    <div
      ref={(el) => {
        registerTile(item.id, el);
      }}
      data-flip-id={item.id}
      className={`unfolding-tile ${
        isCenter ? 'unfolding-tile--center' : 'unfolding-tile--supporting'
      }`}
    >
      <div className="unfolding-tile__perspective">
        <button
          ref={cardRef}
          type="button"
          data-cursor="image"
          tabIndex={isCenter ? -1 : 0}
          aria-disabled={disabled || isCenter ? 'true' : undefined}
          aria-label={
            isCenter
              ? `${item.title} — featured portrait`
              : `Feature ${item.title} in centre`
          }
          className="unfolding-tile__card"
          onPointerEnter={handlers.onPointerEnter}
          onPointerDown={handlers.onPointerDown}
          onPointerMove={handlers.onPointerMove}
          onPointerUp={handlers.onPointerUp}
          onPointerCancel={handlers.onPointerCancel}
          onPointerLeave={handlers.onPointerLeave}
          onClick={handleClick}
        >
          <img
            src={item.src}
            alt={item.alt}
            className="unfolding-tile__img"
            style={{ objectPosition: item.objectPosition || 'center 16%' }}
            loading={isCenter ? 'eager' : 'lazy'}
            decoding="async"
          />
        </button>
      </div>
      <p className="unfolding-tile__caption">{item.title}</p>
    </div>
  );
}

/**
 * Reusable "The Unfolding Lookbook" full-screen warm ivory gallery overlay.
 * Performs a continuous 3D lift -> center expansion -> 4-card staggered unfold
 * from behind the centerpiece, interactive 3D tilt, Flip slot swapping, and
 * exact reverse closing back to the hanging portrait.
 */
export default function UnfoldingLookbook({
  service,
  sourceRect,
  getSourceRect,
  onPickedUpReady,
  onCloseComplete,
}) {
  const { openBooking, isOpen: isBookingOpen } = useBooking();
  const initialCenter = {
    id: service.id,
    title: service.title,
    src: service.src,
    alt: service.alt,
    objectPosition: service.objectPosition,
  };

  const [slots, setSlots] = useState(() => ({
    center: initialCenter,
    outer: service.lookbook.supporting,
  }));
  const [isMobileDeck, setIsMobileDeck] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(max-width: 900px)').matches;
  });
  const [deckIndex, setDeckIndex] = useState(0);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isSwipingDeck, setIsSwipingDeck] = useState(false);

  const deckCards = useMemo(
    () => [
      {
        id: service.id,
        title: service.title,
        src: service.src,
        alt: service.alt,
        objectPosition: service.objectPosition,
      },
      ...service.lookbook.supporting,
    ],
    [service]
  );

  const [phase, setPhase] = useState(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return reduced || !sourceRect ? 'ready' : 'opening';
  }); // 'opening' | 'ready' | 'swapping' | 'closing'

  const overlayRef = useRef(null);
  const backdropRef = useRef(null);
  const decorLeftRef = useRef(null);
  const decorRightRef = useRef(null);
  const silkLeftRef = useRef(null);
  const silkRightRef = useRef(null);
  const silkTweensRef = useRef([]);
  const stageRef = useRef(null);
  const mobileDeckRef = useRef(null);
  const chromeTopRef = useRef(null);
  const chromeBottomRef = useRef(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px)');
    const onChange = (e) => setIsMobileDeck(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const tileRefs = useRef({});
  const tiltResettersRef = useRef({});
  const flipStateRef = useRef(null);
  const pendingRestoreCloseRef = useRef(false);
  const openTimelineRef = useRef(null);
  const closeTimelineRef = useRef(null);
  const onPickedUpReadyRef = useRef(onPickedUpReady);
  useEffect(() => {
    onPickedUpReadyRef.current = onPickedUpReady;
  }, [onPickedUpReady]);

  const registerTile = useCallback((id, el) => {
    if (el) {
      tileRefs.current[id] = el;
    } else {
      delete tileRefs.current[id];
    }
  }, []);

  const registerTiltHandle = useCallback((id, fn) => {
    if (fn) {
      tiltResettersRef.current[id] = fn;
    } else {
      delete tiltResettersRef.current[id];
    }
  }, []);

  const resetAllTilts = useCallback(() => {
    Object.values(tiltResettersRef.current).forEach((fn) => fn?.(true));
  }, []);

  // Preload supporting photographs immediately so they are decoded before Beat 3 unfolds
  useEffect(() => {
    service.lookbook.supporting.forEach((item) => {
      const img = new Image();
      img.src = item.src;
    });
  }, [service.lookbook.supporting]);

  // Lock background scroll cleanly without shifting scroll position
  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, []);

  // Beat 1 -> Beat 2 -> Beat 3 continuous opening transition (runs once per mount, StrictMode-safe)
  useLayoutEffect(() => {
    const backdropEl = backdropRef.current;
    const stageEl = stageRef.current;
    const centerTileEl = tileRefs.current[initialCenter.id];
    const outerEls = stageEl
      ? Array.from(stageEl.querySelectorAll('.unfolding-tile--supporting'))
      : [];
    const chromeEls = [chromeTopRef.current, chromeBottomRef.current, closeBtnRef.current].filter(Boolean);

    if (isMobileDeck) {
      onPickedUpReadyRef.current?.();
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const deckEl = mobileDeckRef.current;
      if (reducedMotion || !backdropEl || !deckEl) {
        gsap.set([backdropEl, deckEl, ...chromeEls].filter(Boolean), {
          opacity: 1,
          y: 0,
          scale: 1,
        });
        queueMicrotask(() => setPhase('ready'));
        closeBtnRef.current?.focus({ preventScroll: true });
        return undefined;
      }

      const ctx = gsap.context(() => {
        gsap.set(backdropEl, { opacity: 0 });
        gsap.set(deckEl, { opacity: 0, y: 18, scale: 0.96 });
        gsap.set(chromeEls, { opacity: 0, y: 12 });

        const tl = gsap.timeline({
          onComplete: () => {
            setPhase('ready');
            closeBtnRef.current?.focus({ preventScroll: true });
          },
        });
        openTimelineRef.current = tl;
        tl.to(backdropEl, { opacity: 1, duration: 0.38, ease: 'power2.out' })
          .to(deckEl, { opacity: 1, y: 0, scale: 1, duration: 0.52, ease: 'power3.out' }, 0.08)
          .to(chromeEls, { opacity: 1, y: 0, duration: 0.45, stagger: 0.05, ease: 'power2.out' }, 0.14);
      }, overlayRef);

      return () => ctx.revert();
    }

    if (!backdropEl || !centerTileEl) {
      onPickedUpReadyRef.current?.();
      queueMicrotask(() => setPhase('ready'));
      return undefined;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || !sourceRect) {
      onPickedUpReadyRef.current?.();
      const staticEls = [
        backdropEl,
        centerTileEl,
        ...outerEls,
        ...chromeEls,
        decorLeftRef.current,
        decorRightRef.current,
      ].filter(Boolean);
      gsap.set(staticEls, {
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
      });
      closeBtnRef.current?.focus({ preventScroll: true });
      return undefined;
    }

    const ctx = gsap.context(() => {
      const targetRect = centerTileEl.getBoundingClientRect();
      const initDx =
        sourceRect.left +
        sourceRect.width / 2 -
        (targetRect.left + targetRect.width / 2);
      const initDy =
        sourceRect.top +
        sourceRect.height / 2 -
        (targetRect.top + targetRect.height / 2);
      const initScale = sourceRect.width / Math.max(1, targetRect.width);

      // Position supporting tiles directly behind the centerpiece initially
      const outerOffsets = outerEls.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          el,
          dx: targetRect.left + targetRect.width / 2 - (r.left + r.width / 2),
          dy: targetRect.top + targetRect.height / 2 - (r.top + r.height / 2),
        };
      });

      gsap.set(backdropEl, { opacity: 0 });
      gsap.set(chromeEls, { opacity: 0, y: 14 });
      outerOffsets.forEach(({ el, dx, dy }) => {
        gsap.set(el, { x: dx, y: dy, scale: 0.88, opacity: 0 });
      });

      const isDesktop = window.matchMedia('(min-width: 901px)').matches;
      const decorLeftEl = decorLeftRef.current;
      const decorRightEl = decorRightRef.current;
      if (isDesktop && decorLeftEl && decorRightEl) {
        gsap.set(decorLeftEl, { opacity: 0, x: -54 });
        gsap.set(decorRightEl, { opacity: 0, x: 54 });
      }

      // Pin centerpiece directly over the clicked hanging card
      gsap.set(centerTileEl, {
        x: initDx,
        y: initDy,
        scale: initScale,
        zIndex: 25,
      });

      onPickedUpReadyRef.current?.();

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(centerTileEl, { clearProps: 'zIndex' });
          setPhase('ready');
          closeBtnRef.current?.focus({ preventScroll: true });

          if (isDesktop) {
            const leftDrift = silkLeftRef.current
              ? gsap.to(silkLeftRef.current, {
                  y: 6,
                  x: 3,
                  rotation: 0.65,
                  duration: 7.4,
                  ease: 'sine.inOut',
                  yoyo: true,
                  repeat: -1,
                })
              : null;
            const rightDrift = silkRightRef.current
              ? gsap.to(silkRightRef.current, {
                  y: -6,
                  x: -3,
                  rotation: -0.65,
                  duration: 8.6,
                  ease: 'sine.inOut',
                  yoyo: true,
                  repeat: -1,
                })
              : null;
            silkTweensRef.current = [leftDrift, rightDrift].filter(Boolean);
          }
        },
      });
      openTimelineRef.current = tl;

      // Beat 1: Lift selected photograph forward in 3D space while ivory gallery rises
      tl.to(centerTileEl, {
        scale: initScale * 1.07,
        y: initDy - 6,
        duration: 0.34,
        ease: 'power2.out',
      })
        .to(
          backdropEl,
          {
            opacity: 1,
            duration: 0.56,
            ease: 'power2.out',
          },
          0.04
        )
        // Beat 2: Shared-element glide & enlarge to centerpiece position
        .to(
          centerTileEl,
          {
            x: 0,
            y: 0,
            scale: 1,
            duration: 0.76,
            ease: 'power3.inOut',
          },
          0.32
        )
        // Beat 3: Unfold the four supporting photographs outward from behind centerpiece
        .to(
          outerEls,
          {
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.74,
            stagger: 0.085,
            ease: 'power3.out',
          },
          1.02
        )
        .to(
          chromeEls,
          {
            opacity: 1,
            y: 0,
            duration: 0.62,
            stagger: 0.06,
            ease: 'power3.out',
          },
          1.06
        );

      if (isDesktop && decorLeftEl && decorRightEl) {
        tl.to(
          decorLeftEl,
          {
            opacity: 1,
            x: 0,
            duration: 0.9,
            ease: 'power3.out',
          },
          1.08
        ).to(
          decorRightEl,
          {
            opacity: 1,
            x: 0,
            duration: 0.9,
            ease: 'power3.out',
          },
          1.12
        );
      }
    }, overlayRef);

    return () => {
      silkTweensRef.current.forEach((tw) => tw?.kill());
      silkTweensRef.current = [];
      ctx.revert();
    };
    // Mount-only entrance sequence anchored to initial sourceRect
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const runReverseFoldAndFlyBack = useCallback(() => {
    const backdropEl = backdropRef.current;
    const stageEl = stageRef.current;
    const centerTileEl = tileRefs.current[initialCenter.id];
    const outerEls = stageEl
      ? Array.from(stageEl.querySelectorAll('.unfolding-tile--supporting'))
      : [];
    const chromeEls = [chromeTopRef.current, chromeBottomRef.current, closeBtnRef.current].filter(Boolean);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const destRect = getSourceRect?.() || sourceRect;

    if (reducedMotion || !backdropEl || !centerTileEl || !destRect) {
      onCloseComplete?.();
      return;
    }

    const centerRect = centerTileEl.getBoundingClientRect();
    const backDx =
      destRect.left +
      destRect.width / 2 -
      (centerRect.left + centerRect.width / 2);
    const backDy =
      destRect.top +
      destRect.height / 2 -
      (centerRect.top + centerRect.height / 2);
    const backScale = destRect.width / Math.max(1, centerRect.width);

    const outerFoldTargets = outerEls.map((el) => {
      const r = el.getBoundingClientRect();
      return {
        el,
        dx: centerRect.left + centerRect.width / 2 - (r.left + r.width / 2),
        dy: centerRect.top + centerRect.height / 2 - (r.top + r.height / 2),
      };
    });

    gsap.set(centerTileEl, { zIndex: 25 });

    const tl = gsap.timeline({
      onComplete: () => {
        onCloseComplete?.();
      },
    });
    closeTimelineRef.current = tl;

    silkTweensRef.current.forEach((tw) => tw?.kill());
    silkTweensRef.current = [];
    if (decorLeftRef.current) {
      tl.to(
        decorLeftRef.current,
        { opacity: 0, x: -42, duration: 0.38, ease: 'power2.in' },
        0
      );
    }
    if (decorRightRef.current) {
      tl.to(
        decorRightRef.current,
        { opacity: 0, x: 42, duration: 0.38, ease: 'power2.in' },
        0
      );
    }

    tl.to(chromeEls, {
      opacity: 0,
      y: 8,
      duration: 0.28,
      ease: 'power2.in',
    });

    outerFoldTargets.forEach(({ el, dx, dy }, i) => {
      tl.to(
        el,
        {
          x: dx,
          y: dy,
          scale: 0.88,
          opacity: 0,
          duration: 0.44,
          ease: 'power3.in',
        },
        0.05 + i * 0.04
      );
    });

    tl.to(
      centerTileEl,
      {
        x: backDx,
        y: backDy - 4,
        scale: backScale * 1.04,
        duration: 0.64,
        ease: 'power3.inOut',
      },
      0.38
    )
      .to(
        backdropEl,
        {
          opacity: 0,
          duration: 0.42,
          ease: 'power2.out',
        },
        0.6
      )
      .to(
        centerTileEl,
        {
          y: backDy,
          scale: backScale,
          duration: 0.18,
          ease: 'power2.out',
        },
        1.0
      );
  }, [getSourceRect, initialCenter.id, onCloseComplete, sourceRect]);

  // Execute GSAP Flip whenever a supporting photograph swaps with centerpiece
  useLayoutEffect(() => {
    if (!flipStateRef.current || !stageRef.current) return;
    const state = flipStateRef.current;
    flipStateRef.current = null;

    const isRestoringOriginal = pendingRestoreCloseRef.current;
    if (isRestoringOriginal) {
      pendingRestoreCloseRef.current = false;
    }

    Flip.from(state, {
      duration: isRestoringOriginal ? 0.46 : 0.72,
      ease: 'power3.inOut',
      absolute: true,
      scale: true,
      zIndex: 30,
      onComplete: () => {
        if (isRestoringOriginal) {
          runReverseFoldAndFlyBack();
        } else {
          setPhase('ready');
        }
      },
    });
  }, [slots, runReverseFoldAndFlyBack]);

  const handleSwapWithCenter = (outerIdx) => {
    if (phase !== 'ready') return;
    const stageEl = stageRef.current;
    if (!stageEl) return;

    resetAllTilts();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reducedMotion) {
      flipStateRef.current = Flip.getState(
        stageEl.querySelectorAll('.unfolding-tile')
      );
      setPhase('swapping');
    }

    setSlots((prev) => {
      const nextOuter = [...prev.outer];
      const clickedItem = nextOuter[outerIdx];
      nextOuter[outerIdx] = {
        ...prev.center,
        slot: clickedItem.slot,
      };
      return {
        center: {
          ...clickedItem,
          slot: 'center',
        },
        outer: nextOuter,
      };
    });
  };

  const handleClose = useCallback(() => {
    if (phase === 'opening' || phase === 'closing' || phase === 'swapping') return;
    setPhase('closing');
    resetAllTilts();

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || isMobileDeck) {
      if (!reducedMotion && isMobileDeck && backdropRef.current && mobileDeckRef.current) {
        const tl = gsap.timeline({ onComplete: () => onCloseComplete?.() });
        closeTimelineRef.current = tl;
        tl.to([mobileDeckRef.current, chromeTopRef.current, chromeBottomRef.current, closeBtnRef.current].filter(Boolean), {
          opacity: 0,
          y: 10,
          duration: 0.28,
          ease: 'power2.in',
        }).to(backdropRef.current, { opacity: 0, duration: 0.28, ease: 'power2.out' }, 0.12);
        return;
      }
      onCloseComplete?.();
      return;
    }

    // If centerpiece was swapped, restore original Bridal Elegance to center first
    if (slots.center.id !== initialCenter.id && stageRef.current) {
      const origIdx = slots.outer.findIndex((o) => o.id === initialCenter.id);
      if (origIdx !== -1) {
        flipStateRef.current = Flip.getState(
          stageRef.current.querySelectorAll('.unfolding-tile')
        );
        pendingRestoreCloseRef.current = true;
        setSlots((prev) => {
          const nextOuter = [...prev.outer];
          const origItem = nextOuter[origIdx];
          nextOuter[origIdx] = {
            ...prev.center,
            slot: origItem.slot,
          };
          return {
            center: {
              ...origItem,
              slot: 'center',
            },
            outer: nextOuter,
          };
        });
        return;
      }
    }

    runReverseFoldAndFlyBack();
  }, [
    initialCenter.id,
    isMobileDeck,
    onCloseComplete,
    phase,
    resetAllTilts,
    runReverseFoldAndFlyBack,
    slots.center.id,
    slots.outer,
  ]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (isBookingOpen) return;
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [handleClose, isBookingOpen]);

  useEffect(() => {
    return () => {
      openTimelineRef.current?.kill();
      closeTimelineRef.current?.kill();
    };
  }, []);

  const interactionsLocked = phase !== 'ready';

  const stepMobileDeck = useCallback(
    (delta) => {
      setDeckIndex((prev) => (prev + delta + deckCards.length) % deckCards.length);
    },
    [deckCards.length]
  );

  const handleDeckPointerDown = useCallback(
    (event) => {
      if (interactionsLocked) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;

      const startX = event.clientX;
      const startY = event.clientY;
      let swiping = false;
      let currentDx = 0;

      const onMove = (e) => {
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (!swiping) {
          if (Math.abs(dx) < 8) return;
          if (Math.abs(dy) > Math.abs(dx) * 1.15) {
            cleanup();
            return;
          }
          swiping = true;
          setIsSwipingDeck(true);
        }
        currentDx = dx;
        setDragOffsetX(dx);
      };

      const onEnd = () => {
        cleanup();
        if (!swiping) return;
        setIsSwipingDeck(false);
        if (currentDx <= -44) {
          stepMobileDeck(1);
        } else if (currentDx >= 44) {
          stepMobileDeck(-1);
        }
        setDragOffsetX(0);
      };

      const cleanup = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onEnd);
        window.removeEventListener('pointercancel', onEnd);
      };

      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerup', onEnd);
      window.addEventListener('pointercancel', onEnd);
    },
    [interactionsLocked, stepMobileDeck]
  );

  return createPortal(
    <div
      ref={overlayRef}
      className="unfolding-lookbook"
      role="dialog"
      aria-modal="true"
      aria-label={`${service.lookbook.heading} Lookbook`}
    >
      <div ref={backdropRef} className="unfolding-lookbook__backdrop" />

      <div className="unfolding-lookbook__decor" aria-hidden="true">
        <div
          ref={decorLeftRef}
          className="unfolding-lookbook__decor-cluster unfolding-lookbook__decor-cluster--left"
        >
          <img
            ref={silkLeftRef}
            src="/images/services/decor/crimson-silk-left.png"
            alt=""
            className="unfolding-lookbook__silk unfolding-lookbook__silk--left"
            decoding="async"
          />
          <img
            src="/images/services/decor/crimson-flower-left.png"
            alt=""
            className="unfolding-lookbook__flower unfolding-lookbook__flower--left"
            decoding="async"
          />
        </div>

        <div
          ref={decorRightRef}
          className="unfolding-lookbook__decor-cluster unfolding-lookbook__decor-cluster--right"
        >
          <img
            ref={silkRightRef}
            src="/images/services/decor/crimson-silk-right.png"
            alt=""
            className="unfolding-lookbook__silk unfolding-lookbook__silk--right"
            decoding="async"
          />
          <img
            src="/images/services/decor/crimson-flower-right.png"
            alt=""
            className="unfolding-lookbook__flower unfolding-lookbook__flower--right"
            decoding="async"
          />
        </div>
      </div>

      <div className="unfolding-lookbook__shell">
        <button
          ref={closeBtnRef}
          type="button"
          className="unfolding-lookbook__close"
          aria-label="Close lookbook"
          onClick={handleClose}
        >
          <X size={22} strokeWidth={1.35} aria-hidden="true" />
        </button>

        <header ref={chromeTopRef} className="unfolding-lookbook__header">
          <p className="unfolding-lookbook__eyebrow">
            {service.lookbook.eyebrow}
          </p>
          <h2 className="unfolding-lookbook__heading">
            {service.lookbook.heading}
          </h2>
        </header>

        {/* Mobile Stacked Swipeable Photograph Deck */}
        {isMobileDeck && (
          <div ref={mobileDeckRef} className="unfolding-mobile-deck">
            <div
              className={`unfolding-mobile-deck__stack ${isSwipingDeck ? 'is-swiping' : ''}`}
              onPointerDown={handleDeckPointerDown}
              aria-roledescription="swipeable photograph deck"
              aria-label={`${service.lookbook.heading} looks`}
            >
              {deckCards.map((card, idx) => {
                const total = deckCards.length;
                const offset = (idx - deckIndex + total) % total;
                const isFront = offset === 0;
                let transform = 'translate3d(0, 0, 0) scale(0.86)';
                let opacity = 0;
                let zIndex = 1;

                if (isFront) {
                  const rot = dragOffsetX * 0.032;
                  transform = `translate3d(${dragOffsetX}px, 0, 0) rotate(${rot.toFixed(2)}deg) scale(1)`;
                  opacity = 1;
                  zIndex = 5;
                } else if (offset === 1) {
                  transform = 'translate3d(16px, 6px, 0) rotate(3deg) scale(0.94)';
                  opacity = 0.85;
                  zIndex = 4;
                } else if (offset === total - 1) {
                  transform = 'translate3d(-16px, 6px, 0) rotate(-3deg) scale(0.94)';
                  opacity = 0.85;
                  zIndex = 3;
                } else if (offset === 2) {
                  transform = 'translate3d(26px, 12px, 0) rotate(5deg) scale(0.89)';
                  opacity = 0.55;
                  zIndex = 2;
                }

                return (
                  <figure
                    key={card.id}
                    className={`unfolding-mobile-deck__card ${
                      isFront ? 'is-front' : ''
                    } ${isFront && isSwipingDeck ? 'is-dragging' : ''}`}
                    style={{ transform, opacity, zIndex }}
                    aria-hidden={!isFront}
                  >
                    <img
                      src={card.src}
                      alt={card.alt}
                      className="unfolding-mobile-deck__img"
                      style={{ objectPosition: card.objectPosition || 'center 16%' }}
                      loading="eager"
                      decoding="async"
                      draggable={false}
                    />
                  </figure>
                );
              })}
            </div>

            <p className="unfolding-mobile-deck__caption" aria-live="polite">
              {deckCards[deckIndex]?.title}
            </p>

            <div className="unfolding-mobile-deck__controls">
              <button
                type="button"
                className="unfolding-mobile-deck__nav"
                aria-label="Previous look"
                onClick={() => stepMobileDeck(-1)}
              >
                <ArrowLeft size={16} strokeWidth={1.35} aria-hidden="true" />
              </button>
              <span className="unfolding-mobile-deck__count" aria-hidden="true">
                {String(deckIndex + 1).padStart(2, '0')} /{' '}
                {String(deckCards.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                className="unfolding-mobile-deck__nav"
                aria-label="Next look"
                onClick={() => stepMobileDeck(1)}
              >
                <ArrowRight size={16} strokeWidth={1.35} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        <div ref={stageRef} className="unfolding-lookbook__stage">
          {/* Desktop Left Column / Mobile 2x2 Slots 0 & 1 */}
          <div className="unfolding-lookbook__slot unfolding-lookbook__slot--upper-left">
            <LookbookCard
              key={slots.outer[0].id}
              item={slots.outer[0]}
              slotIndex={0}
              isCenter={false}
              disabled={interactionsLocked}
              onSelect={handleSwapWithCenter}
              registerTile={registerTile}
              onTiltHandle={registerTiltHandle}
            />
          </div>

          <div className="unfolding-lookbook__slot unfolding-lookbook__slot--lower-left">
            <LookbookCard
              key={slots.outer[1].id}
              item={slots.outer[1]}
              slotIndex={1}
              isCenter={false}
              disabled={interactionsLocked}
              onSelect={handleSwapWithCenter}
              registerTile={registerTile}
              onTiltHandle={registerTiltHandle}
            />
          </div>

          {/* Centerpiece */}
          <div className="unfolding-lookbook__slot unfolding-lookbook__slot--center">
            <LookbookCard
              key={slots.center.id}
              item={slots.center}
              isCenter
              disabled={interactionsLocked}
              onSelect={() => {}}
              registerTile={registerTile}
              onTiltHandle={registerTiltHandle}
            />
          </div>

          {/* Desktop Right Column / Mobile 2x2 Slots 2 & 3 */}
          <div className="unfolding-lookbook__slot unfolding-lookbook__slot--upper-right">
            <LookbookCard
              key={slots.outer[2].id}
              item={slots.outer[2]}
              slotIndex={2}
              isCenter={false}
              disabled={interactionsLocked}
              onSelect={handleSwapWithCenter}
              registerTile={registerTile}
              onTiltHandle={registerTiltHandle}
            />
          </div>

          <div className="unfolding-lookbook__slot unfolding-lookbook__slot--lower-right">
            <LookbookCard
              key={slots.outer[3].id}
              item={slots.outer[3]}
              slotIndex={3}
              isCenter={false}
              disabled={interactionsLocked}
              onSelect={handleSwapWithCenter}
              registerTile={registerTile}
              onTiltHandle={registerTiltHandle}
            />
          </div>
        </div>

        <footer ref={chromeBottomRef} className="unfolding-lookbook__footer">
          <p className="unfolding-lookbook__tagline">
            {service.lookbook.tagline}
          </p>
          <button
            type="button"
            className="unfolding-lookbook__cta"
            onClick={(e) => openBooking(service.id, e.currentTarget)}
          >
            <span>{service.lookbook.ctaLabel}</span>
            <ArrowRight size={15} strokeWidth={1.35} aria-hidden="true" />
          </button>
        </footer>
      </div>
    </div>,
    document.body
  );
}
