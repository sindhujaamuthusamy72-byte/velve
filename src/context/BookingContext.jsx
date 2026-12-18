import { useCallback, useMemo, useRef, useState } from 'react';
import { BookingContext } from './useBooking';

const SERVICE_ID_TO_TITLE = {
  'bridal-elegance': 'Bridal Elegance',
  'traditional-artistry': 'Traditional Artistry',
  'editorial-beauty': 'Editorial Beauty',
  'occasion-glam': 'Occasion Glam',
};

export function BookingProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [preselectedService, setPreselectedService] = useState('');
  const triggerRef = useRef(null);

  const openBooking = useCallback((serviceOrEvent, explicitTriggerEl) => {
    let serviceTitle = '';
    let triggerEl = explicitTriggerEl || null;

    if (typeof serviceOrEvent === 'string') {
      serviceTitle = SERVICE_ID_TO_TITLE[serviceOrEvent] || serviceOrEvent;
    } else if (serviceOrEvent?.currentTarget instanceof HTMLElement) {
      triggerEl = serviceOrEvent.currentTarget;
    }

    if (!triggerEl && document.activeElement instanceof HTMLElement) {
      triggerEl = document.activeElement;
    }

    triggerRef.current = triggerEl;
    setPreselectedService(serviceTitle);
    setIsOpen(true);
  }, []);

  const closeBooking = useCallback(() => {
    setIsOpen(false);
    const returnEl = triggerRef.current;
    triggerRef.current = null;
    if (returnEl && typeof returnEl.focus === 'function' && returnEl.isConnected) {
      window.requestAnimationFrame(() => {
        returnEl.focus({ preventScroll: true });
      });
    }
  }, []);

  const value = useMemo(
    () => ({
      isOpen,
      preselectedService,
      openBooking,
      closeBooking,
    }),
    [isOpen, preselectedService, openBooking, closeBooking]
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}
