import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, X } from 'lucide-react';
import { formatINR } from '../../constants/shop';
import { useBag } from '../../context/useBag';
import ProductVisual from './ProductVisual';
import './BagDrawer.css';

export default function BagDrawer() {
  const {
    items,
    totalCount,
    subtotal,
    complimentaryGift,
    isBagOpen,
    closeBag,
    updateQuantity,
    removeItem,
    clearBag,
  } = useBag();

  const [demoOrderPlaced, setDemoOrderPlaced] = useState(null);
  const closeBtnRef = useRef(null);

  const handleClose = useCallback(() => {
    setDemoOrderPlaced(null);
    closeBag();
  }, [closeBag]);

  useEffect(() => {
    if (!isBagOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const rafId = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.cancelAnimationFrame(rafId);
    };
  }, [isBagOpen, handleClose]);

  const handleDemoCheckout = () => {
    if (items.length === 0) return;
    setDemoOrderPlaced({
      count: totalCount,
      total: subtotal,
    });
    clearBag();
  };

  return (
    <>
      <div
        className={`velve-bag-backdrop ${isBagOpen ? 'is-open' : ''}`}
        aria-hidden="true"
        onClick={handleClose}
      />

      <aside
        className={`velve-bag-drawer ${isBagOpen ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!isBagOpen}
        aria-label="Shopping Bag"
      >
        <div className="velve-bag-drawer__header">
          <h2 className="velve-bag-drawer__title">
            Your Bag
            <span className="velve-bag-drawer__count">({totalCount})</span>
          </h2>

          <button
            ref={closeBtnRef}
            type="button"
            className="velve-bag-drawer__close"
            aria-label="Close shopping bag"
            tabIndex={isBagOpen ? 0 : -1}
            onClick={handleClose}
          >
            <X size={20} strokeWidth={1.35} aria-hidden="true" />
          </button>
        </div>

        <div className="velve-bag-drawer__body">
          {demoOrderPlaced ? (
            <div className="velve-bag-drawer__empty" role="status">
              <p className="velve-bag-drawer__empty-title">
                Atelier Order Preview Confirmed
              </p>
              <p className="velve-bag-drawer__empty-copy">
                Demonstration checkout complete for {demoOrderPlaced.count}{' '}
                {demoOrderPlaced.count === 1 ? 'selection' : 'selections'} (
                {formatINR(demoOrderPlaced.total)}). No payment was processed.
              </p>
              <Link
                to="/shop"
                className="velve-bag-drawer__shop-link"
                onClick={handleClose}
              >
                Continue Exploring
              </Link>
            </div>
          ) : items.length === 0 ? (
            <div className="velve-bag-drawer__empty">
              <p className="velve-bag-drawer__empty-title">
                Your bag is currently empty
              </p>
              <p className="velve-bag-drawer__empty-copy">
                Discover thoughtfully crafted lip, complexion, eye, and brush
                essentials from The Beauty Edit.
              </p>
              <Link
                to="/shop"
                className="velve-bag-drawer__shop-link"
                onClick={handleClose}
              >
                Explore The Beauty Edit
              </Link>
            </div>
          ) : (
            <ul className="velve-bag-drawer__list">
              {items.map((item) => (
                <li key={item.lineKey} className="velve-bag-drawer__item">
                  <div className="velve-bag-drawer__thumb">
                    <ProductVisual product={item} size="thumb" />
                  </div>

                  <div className="velve-bag-drawer__info">
                    <div className="velve-bag-drawer__row-top">
                      <div>
                        <h3 className="velve-bag-drawer__item-name">
                          {item.name}
                        </h3>
                        <p className="velve-bag-drawer__item-type">{item.type}</p>
                        {item.shade && (
                          <p className="velve-bag-drawer__item-shade">
                            <span
                              className="velve-bag-drawer__shade-dot"
                              style={{ backgroundColor: item.shade.hex }}
                              aria-hidden="true"
                            />
                            <span>{item.shade.name}</span>
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        className="velve-bag-drawer__remove"
                        aria-label={`Remove ${item.name} from bag`}
                        onClick={() => removeItem(item.lineKey)}
                      >
                        Remove
                      </button>
                    </div>

                    <div className="velve-bag-drawer__row-bottom">
                      <div className="velve-bag-drawer__qty">
                        <button
                          type="button"
                          className="velve-bag-drawer__qty-btn"
                          aria-label={`Decrease quantity of ${item.name}`}
                          onClick={() =>
                            updateQuantity(item.lineKey, item.quantity - 1)
                          }
                        >
                          <Minus size={12} strokeWidth={1.4} aria-hidden="true" />
                        </button>
                        <span className="velve-bag-drawer__qty-val">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          className="velve-bag-drawer__qty-btn"
                          aria-label={`Increase quantity of ${item.name}`}
                          onClick={() =>
                            updateQuantity(item.lineKey, item.quantity + 1)
                          }
                        >
                          <Plus size={12} strokeWidth={1.4} aria-hidden="true" />
                        </button>
                      </div>

                      <p className="velve-bag-drawer__line-price">
                        {formatINR(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}

              {complimentaryGift && (
                <li
                  key={complimentaryGift.lineKey}
                  className="velve-bag-drawer__item velve-bag-drawer__item--gift"
                >
                  <div className="velve-bag-drawer__thumb">
                    <ProductVisual product={complimentaryGift} size="thumb" />
                  </div>

                  <div className="velve-bag-drawer__info">
                    <div className="velve-bag-drawer__row-top">
                      <div>
                        <h3 className="velve-bag-drawer__item-name">
                          {complimentaryGift.name}
                        </h3>
                        <p className="velve-bag-drawer__item-type">
                          {complimentaryGift.type}
                        </p>
                      </div>

                      <span className="velve-bag-drawer__gift-badge">
                        Included
                      </span>
                    </div>

                    <div className="velve-bag-drawer__row-bottom">
                      <span className="velve-bag-drawer__gift-qty">
                        Qty: 1 (Gifted with order)
                      </span>
                      <p className="velve-bag-drawer__line-price">
                        {formatINR(0)}
                      </p>
                    </div>
                  </div>
                </li>
              )}
            </ul>
          )}
        </div>

        {items.length > 0 && !demoOrderPlaced && (
          <div className="velve-bag-drawer__footer">
            <div className="velve-bag-drawer__subtotal-row">
              <span className="velve-bag-drawer__subtotal-label">Subtotal</span>
              <span className="velve-bag-drawer__subtotal-amount">
                {formatINR(subtotal)}
              </span>
            </div>
            <p className="velve-bag-drawer__note">
              Demonstration boutique bag — no payment is processed.
            </p>
            <button
              type="button"
              className="velve-bag-drawer__checkout"
              onClick={handleDemoCheckout}
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
