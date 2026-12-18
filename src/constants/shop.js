export const SHOP_CATEGORIES = ['All', 'Lips', 'Face', 'Eyes', 'Tools'];

export const SHOP_PRODUCTS = [
  {
    id: 'velvet-kiss',
    name: 'Velvet Kiss',
    type: 'Matte Lipstick',
    category: 'Lips',
    price: 899,
    image: '/images/products/lipstick.png',
    hasAsset: true,
    alt: 'VELVÉ Velvet Kiss Matte Lipstick in glossy crimson and brushed gold case',
    description:
      'A richly pigmented, weightless matte veil that glides across the lips with cushiony velvet comfort and enduring satin-matte depth.',
    shades: [
      { name: 'Rouge Atelier', hex: '#A80614' },
      { name: 'Crimson Mulberry', hex: '#6F192E' },
      { name: 'Petal Rose', hex: '#C66A73' },
      { name: 'Cashmere Nude', hex: '#B9856D' },
      { name: 'Spiced Cocoa', hex: '#7A4236' },
    ],
  },
  {
    id: 'glass-petal',
    name: 'Glass Petal',
    type: 'Lip Gloss',
    category: 'Lips',
    price: 749,
    image: '/images/products/lip-gloss.png',
    hasAsset: true,
    alt: 'VELVÉ Glass Petal Lip Gloss in clear crimson vial with metallic gold cap',
    description:
      'A luminous, serum-infused lip glaze delivering mirror-like radiance and non-sticky botanical hydration in a single sweep.',
    shades: [
      { name: 'Crimson Dew', hex: '#B41B2B' },
      { name: 'Blush Quartz', hex: '#D8828E' },
      { name: 'Honeyed Nude', hex: '#C68D79' },
      { name: 'Pure Veil', hex: '#EAD7D0' },
    ],
  },
  {
    id: 'second-skin',
    name: 'Second Skin',
    type: 'Luminous Foundation',
    category: 'Face',
    price: 1499,
    image: '/images/products/foundation.png',
    hasAsset: true,
    alt: 'VELVÉ Second Skin Luminous Foundation in frosted glass bottle with brushed gold cap',
    description:
      'A breathable, skin-first complexion elixir that evens tone effortlessly while preserving natural luminosity from morning into evening.',
    shades: [
      { name: '01 Porcelain Ivory', hex: '#F0DCC8' },
      { name: '02 Warm Sand', hex: '#E1C09E' },
      { name: '03 Golden Honey', hex: '#CCA078' },
      { name: '04 Deep Amber', hex: '#A5724F' },
      { name: '05 Rich Espresso', hex: '#6D4630' },
    ],
  },
  {
    id: 'rose-whisper',
    name: 'Rosé Whisper',
    type: 'Silk Powder Blush',
    category: 'Face',
    price: 799,
    image: '/images/products/compact.png',
    hasAsset: true,
    alt: 'VELVÉ Rosé Whisper Silk Powder Blush in open glossy crimson and brushed gold compact',
    description:
      'Finely milled silk-touch cheek colour that diffuses seamlessly into the skin for a soft, sunlit editorial flush.',
    shades: [
      { name: 'Rosé Petal', hex: '#CF6B75' },
      { name: 'Atelier Crimson', hex: '#A82334' },
      { name: 'Apricot Silk', hex: '#D78874' },
      { name: 'Dusty Mauve', hex: '#AF6D7B' },
    ],
  },
  {
    id: 'bare-secret',
    name: 'Bare Secret',
    type: 'Concealer',
    category: 'Face',
    price: 999,
    image: '/images/products/concealer.png',
    hasAsset: true,
    alt: 'VELVÉ Bare Secret Concealer in clear vial with glossy crimson cap',
    description:
      'A crease-resistant, radiant serum concealer that softly illuminates under-eyes and blurs imperfections with zero weight.',
    shades: [
      { name: '01 Fair Ivory', hex: '#F2DFCE' },
      { name: '02 Light Beige', hex: '#E3C5A8' },
      { name: '03 Medium Warm', hex: '#CFA37C' },
      { name: '04 Tan Bronze', hex: '#A77450' },
    ],
  },
  {
    id: 'midnight-muse',
    name: 'Midnight Muse',
    type: 'Eyeshadow Palette',
    category: 'Eyes',
    price: 1699,
    image: '/images/products/eyeshadow.png',
    hasAsset: true,
    alt: 'VELVÉ Midnight Muse Eyeshadow Palette in brushed gold six-pan compact',
    description:
      'Nine velvet-matte and burnished metallic eye pigments curated for effortless daytime definition and smoky evening drama.',
    shades: null,
  },
  {
    id: 'the-final-flutter',
    name: 'The Final Flutter',
    type: 'Mascara',
    category: 'Eyes',
    price: 899,
    image: '/images/products/mascara.png',
    hasAsset: true,
    alt: 'VELVÉ The Final Flutter Mascara in glossy crimson tube with wand applicator',
    description:
      'A conditioning carbon-black tubing mascara sculpted to lift, lengthen, and fan every lash without smudging or flaking.',
    shades: null,
  },
  {
    id: 'the-artists-touch',
    name: "The Artist's Touch",
    type: 'Makeup Brush',
    category: 'Tools',
    price: 599,
    image: '/images/products/brush.png',
    hasAsset: true,
    alt: "VELVÉ The Artist's Touch Makeup Brush with glossy crimson handle and brushed gold ferrule",
    description:
      'Hand-tapered vegan fibres balanced on a lacquered crimson handle for diffused blush, bronzer, and powder artistry.',
    shades: null,
  },
];

export const COMPLIMENTARY_GIFT = {
  id: 'crimson-veil-gift',
  lineKey: 'crimson-veil-gift::complimentary',
  name: 'Crimson Veil by VELVÉ',
  type: 'Signature Fragrance — Complimentary Gift',
  price: 0,
  image: '/images/why-velve/crimson-veil.png',
  alt: 'Crimson Veil by VELVÉ complimentary signature fragrance bottle',
  quantity: 1,
  isComplimentaryGift: true,
};

export function formatINR(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
}
