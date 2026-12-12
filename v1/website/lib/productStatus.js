/**
 * Determines whether a product is inactive or out of stock and belongs in the Stock Out section.
 */
export function isProductStockOut(product) {
  if (!product) return true;
  if (product.hidden === true || product.isHidden === true || product.inStock === false) {
    return true;
  }

  if (typeof product.currentStock === 'number' && product.currentStock <= 0) {
    return true;
  }

  if (product.sizeStock && typeof product.sizeStock === 'object') {
    const stockValues = Object.values(product.sizeStock).map((v) => Number(v) || 0);
    if (stockValues.length > 0 && stockValues.every((v) => v <= 0)) {
      return true;
    }
  }

  return false;
}

/**
 * Normalizes a raw MongoDB or Convex product document into a plain JSON-safe storefront product.
 */
export function normalizeStoreProduct(p) {
  const priceNum =
    typeof p.priceNumber === 'number'
      ? p.priceNumber
      : typeof p.price === 'number'
        ? p.price
        : Number(String(p.price || 0).replace(/[^\d.]/g, '')) || 0;

  const originalPriceNum =
    typeof p.originalPrice === 'number'
      ? p.originalPrice
      : typeof p.listedPrice === 'number'
        ? p.listedPrice
        : null;

  const mainImg = p.mainImage || p.image || (Array.isArray(p.gallery) ? p.gallery[0] : '') || '';
  const gal =
    Array.isArray(p.gallery) && p.gallery.length > 0
      ? p.gallery
      : Array.isArray(p.otherImages) && p.otherImages.length > 0
        ? [mainImg, ...p.otherImages].filter(Boolean)
        : mainImg
          ? [mainImg]
          : [];

  let sizeStock = p.sizeStock && typeof p.sizeStock === 'object' ? { ...p.sizeStock } : {};
  let availableSizes = Array.isArray(p.availableSizes) ? [...p.availableSizes] : [];

  if (Array.isArray(p.variants) && p.variants.length > 0) {
    if (Object.keys(sizeStock).length === 0) {
      sizeStock = {};
      p.variants.forEach((v) => {
        if (v?.size) sizeStock[v.size] = Number(v.stock || 0);
      });
    }
    if (availableSizes.length === 0) {
      availableSizes = p.variants.map((v) => v.size).filter(Boolean);
    }
  }

  const sizeStockValues = Object.values(sizeStock).map((v) => Number(v) || 0);
  const computedStock =
    sizeStockValues.length > 0
      ? sizeStockValues.reduce((sum, v) => sum + v, 0)
      : typeof p.currentStock === 'number'
        ? p.currentStock
        : typeof p.stockQuantity === 'number'
          ? p.stockQuantity
          : typeof p.totalAvailable === 'number'
            ? p.totalAvailable
            : null;

  const isHidden = Boolean(p.hidden ?? p.isHidden);
  const stockOut = isProductStockOut({
    ...p,
    hidden: isHidden,
    isHidden,
    sizeStock,
    currentStock: computedStock,
  });

  const cleanItemId = p.itemId || p.slug || p.id || String(p._id);

  return {
    _id: String(p._id),
    itemId: cleanItemId,
    slug: p.slug || cleanItemId,
    name: p.name || p.title || '',
    title: p.title || p.name || '',
    mainImage: mainImg,
    otherImages: Array.isArray(p.otherImages) && p.otherImages.length > 0 ? p.otherImages : gal.slice(1),
    category: p.category || p.mainCategory || 'Apparel',
    mainCategory: p.mainCategory || p.category || '',
    price: priceNum,
    listedPrice: originalPriceNum,
    originalPrice: originalPriceNum,
    inStock: !stockOut,
    isHidden,
    hidden: isHidden,
    isStockOut: stockOut,
    preOrderEnabled: Boolean(p.preOrderEnabled ?? p.allowPreOrder ?? false),
    isDeleted: Boolean(p.isDeleted),
    color: p.color || '',
    colorHex: p.colorHex || '',
    linkedColorways: Array.isArray(p.linkedColorways)
      ? p.linkedColorways
      : Array.isArray(p.colorways)
        ? p.colorways
        : [],
    availableSizes,
    sizeStock,
    sizeDisplayType: p.sizeDisplayType || 'alpha',
    currentStock: computedStock,
    description: p.description || '',
    features: Array.isArray(p.features) ? p.features : [],
    shipping: {
      weight: Number(p.shipping?.weight || p.weight || 450),
      returnPolicy: p.shipping?.returnPolicy || p.returnPolicy || '7 Days Exchange',
    },
    createdAt: p.createdAt instanceof Date ? p.createdAt.toISOString() : p.createdAt || null,
    updatedAt: p.updatedAt instanceof Date ? p.updatedAt.toISOString() : p.updatedAt || null,
  };
}

export function canPreOrderProduct(product) {
  return Boolean(isProductStockOut(product) && product?.preOrderEnabled);
}
