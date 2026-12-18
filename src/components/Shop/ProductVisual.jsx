import './ProductVisual.css';

export default function ProductVisual({ product, size = 'grid' }) {
  if (!product?.image) {
    return (
      <div
        className={`shop-product-visual shop-product-visual--missing shop-product-visual--${size}`}
        aria-label={`${product?.name || 'Product'} — studio photograph pending`}
      >
        <span className="shop-product-visual__atelier">VELVÉ</span>
        <span className="shop-product-visual__pending-name">{product?.name}</span>
        <span className="shop-product-visual__pending-note">
          Studio image pending
        </span>
      </div>
    );
  }

  const isBrush = product.id === 'the-artists-touch';

  return (
    <div className={`shop-product-visual shop-product-visual--${size}`}>
      <img
        src={product.image}
        alt={product.alt}
        className={`shop-product-visual__img ${
          isBrush ? 'shop-product-visual__img--diagonal' : ''
        }`}
        loading="eager"
        decoding="async"
        draggable={false}
      />
    </div>
  );
}
