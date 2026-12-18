import { useEffect, useRef, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { formatINR } from '../../constants/shop';
import { useBag } from '../../context/useBag';
import ProductVisual from './ProductVisual';
import './QuickViewPanel.css';

function QuickViewBody({ product, onClose }) {
  const { addItem, openBag } = useBag();
  const [selectedShadeIndex, setSelectedShadeIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const addedTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current) {
        window.clearTimeout(addedTimerRef.current);
      }
    };
  }, []);

  const shades = product.shades || null;
  const activeShade = shades ? shades[selectedShadeIndex] || shades[0] : null;

  const handleAddToBag = () => {
    addItem(product, activeShade, quantity);
    setJustAdded(true);
    if (addedTimerRef.current) {
      window.clearTimeout(addedTimerRef.current);
    }
    addedTimerRef.current = window.setTimeout(() => {
      setJustAdded(false);
    }, 2600);
  };

  const handleOpenBag = () => {
    onClose();
    openBag();
  };

  return (
    <div className="velve-quickview__body">
      <div className="velve-quickview__media">
        <ProductVisual product={product} size="quickview" />
      </div>

      <h2 className="velve-quickview__title">{product.name}</h2>
      <p className="velve-quickview__type">{product.type}</p>
      <p className="velve-quickview__price">{formatINR(product.price)}</p>
      <p className="velve-quickview__desc">{product.description}</p>

      {shades && shades.length > 0 && (
        <div className="velve-quickview__shades">
          <p className="velve-quickview__label">
            Shade:
            <strong>{activeShade?.name}</strong>
          </p>

          <div
            className="velve-quickview__swatch-row"
            role="radiogroup"
            aria-label={`Select shade for ${product.name}`}
          >
            {shades.map((shade, idx) => {
              const isSelected = idx === selectedShadeIndex;
              return (
                <button
                  key={shade.name}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={shade.name}
                  title={shade.name}
                  className={`velve-quickview__swatch ${
                    isSelected ? 'is-selected' : ''
                  }`}
                  onClick={() => {
                    setSelectedShadeIndex(idx);
                    setJustAdded(false);
                  }}
                >
                  <span
                    className="velve-quickview__swatch-fill"
                    style={{ backgroundColor: shade.hex }}
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="velve-quickview__qty-row">
        <span className="velve-quickview__qty-label">Quantity</span>
        <div className="velve-quickview__qty-control">
          <button
            type="button"
            className="velve-quickview__qty-btn"
            aria-label="Decrease quantity"
            disabled={quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          >
            <Minus size={14} strokeWidth={1.4} aria-hidden="true" />
          </button>
          <span className="velve-quickview__qty-value" aria-live="polite">
            {quantity}
          </span>
          <button
            type="button"
            className="velve-quickview__qty-btn"
            aria-label="Increase quantity"
            onClick={() => setQuantity((q) => Math.min(99, q + 1))}
          >
            <Plus size={14} strokeWidth={1.4} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="velve-quickview__actions">
        <button
          type="button"
          className="velve-quickview__add"
          onClick={handleAddToBag}
        >
          {justAdded ? 'Added to Bag' : 'Add to Bag'}
        </button>

        {justAdded && (
          <button
            type="button"
            className="velve-quickview__view-bag"
            onClick={handleOpenBag}
          >
            View Shopping Bag
          </button>
        )}
      </div>
    </div>
  );
}

export default function QuickViewPanel({ product, onClose }) {
  const closeBtnRef = useRef(null);
  const isOpen = Boolean(product);

  useEffect(() => {
    if (!isOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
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
  }, [isOpen, onClose]);

  return (
    <>
      <div
        className={`velve-quickview-backdrop ${isOpen ? 'is-open' : ''}`}
        aria-hidden="true"
        onClick={onClose}
      />

      <aside
        className={`velve-quickview ${isOpen ? 'is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!isOpen}
        aria-label={product ? `${product.name} Quick View` : 'Product Quick View'}
      >
        <div className="velve-quickview__top">
          <p className="velve-quickview__eyebrow">THE BEAUTY EDIT</p>
          <button
            ref={closeBtnRef}
            type="button"
            className="velve-quickview__close"
            aria-label="Close product quick view"
            tabIndex={isOpen ? 0 : -1}
            onClick={onClose}
          >
            <X size={20} strokeWidth={1.35} aria-hidden="true" />
          </button>
        </div>

        {product && <QuickViewBody key={product.id} product={product} onClose={onClose} />}
      </aside>
    </>
  );
}
