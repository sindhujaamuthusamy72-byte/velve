import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import { formatINR, SHOP_CATEGORIES, SHOP_PRODUCTS } from '../constants/shop';
import { useBag } from '../context/useBag';
import ProductVisual from '../components/Shop/ProductVisual';
import QuickViewPanel from '../components/Shop/QuickViewPanel';
import './ShopPage.css';

export default function ShopPage() {
  const { addItem } = useBag();

  const [activeCategory, setActiveCategory] = useState('All');
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [recentlyAddedId, setRecentlyAddedId] = useState(null);
  const feedbackTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const visibleProducts = useMemo(() => {
    if (activeCategory === 'All') return SHOP_PRODUCTS;
    return SHOP_PRODUCTS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const handleQuickAdd = (product) => {
    const defaultShade = product.shades?.[0] || null;
    addItem(product, defaultShade, 1);
    setRecentlyAddedId(product.id);
    if (feedbackTimerRef.current) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setRecentlyAddedId(null);
    }, 1400);
  };

  return (
    <section className="velve-shop" aria-label="VELVÉ Beauty Shop">
      <div className="velve-container">
        <header className="velve-shop__header">
          <p className="velve-shop__eyebrow">THE VELVÉ COLLECTION</p>
          <h1 className="velve-shop__heading">The Beauty Edit</h1>
          <p className="velve-shop__tagline">A little luxury in every touch.</p>
        </header>

        <nav className="velve-shop__filters" aria-label="Product categories">
          {SHOP_CATEGORIES.map((category) => {
            const isSelected = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                className={`velve-shop__filter ${isSelected ? 'is-active' : ''}`}
                aria-pressed={isSelected}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            );
          })}
        </nav>

        <div className="velve-shop__grid">
          {visibleProducts.map((product) => {
            const isJustAdded = recentlyAddedId === product.id;
            return (
              <article key={product.id} className="velve-shop-card">
                <button
                  type="button"
                  className="velve-shop-card__visual-btn"
                  data-cursor="product"
                  aria-label={`Quick view ${product.name}`}
                  onClick={() => setQuickViewProduct(product)}
                >
                  <div className="velve-shop-card__media-scale">
                    <ProductVisual product={product} size="grid" />
                  </div>
                  <span className="velve-shop-card__quickview-hint" aria-hidden="true">
                    Quick View
                  </span>
                </button>

                <div className="velve-shop-card__meta">
                  <div className="velve-shop-card__info">
                    <button
                      type="button"
                      className="velve-shop-card__name-btn"
                      onClick={() => setQuickViewProduct(product)}
                    >
                      {product.name}
                    </button>
                    <p className="velve-shop-card__type">{product.type}</p>
                    <p className="velve-shop-card__price">
                      {formatINR(product.price)}
                    </p>
                  </div>

                  <button
                    type="button"
                    className="velve-shop-card__bag-btn"
                    aria-label={
                      isJustAdded
                        ? `${product.name} added to bag`
                        : `Add ${product.name} to bag`
                    }
                    onClick={() => handleQuickAdd(product)}
                  >
                    {isJustAdded ? (
                      <Check size={16} strokeWidth={1.6} aria-hidden="true" />
                    ) : (
                      <ShoppingBag size={17} strokeWidth={1.35} aria-hidden="true" />
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <QuickViewPanel
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </section>
  );
}
