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
    relatedProducts: Array.isArray(p.relatedProducts) ? p.relatedProducts : [],
    accessories: Array.isArray(p.accessories) ? p.accessories : [],
    comboItems: Array.isArray(p.comboItems) ? p.comboItems : [],
    comboPrice: p.comboPrice ? Number(p.comboPrice) : null,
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

function buildCatalogLookup(catalog) {
  const byKey = new Map();
  if (!Array.isArray(catalog)) return byKey;

  catalog.forEach((item) => {
    if (!item || item.isDeleted) return;
    [item.slug, item.itemId, item.id, item._id]
      .filter(Boolean)
      .forEach((k) => {
        const key = String(k).trim().toLowerCase();
        if (key && !byKey.has(key)) byKey.set(key, item);
      });
  });

  return byKey;
}

function getProductKeys(product) {
  if (!product) return [];
  return [product.slug, product.itemId, product.id, product._id]
    .filter(Boolean)
    .map((k) => String(k).trim().toLowerCase());
}

/**
 * Resolve stored product relationship refs (slug/itemId/_id strings or combo objects)
 * against the loaded catalog while preserving reference order and avoiding duplicates.
 */
export function resolveCatalogRefs(refs, catalog, excludeProduct = null) {
  if (!Array.isArray(refs) || refs.length === 0 || !Array.isArray(catalog) || catalog.length === 0) {
    return [];
  }

  const byKey = buildCatalogLookup(catalog);
  const excludeKeys = new Set(getProductKeys(excludeProduct));
  const seen = new Set();
  const resolved = [];

  refs.forEach((ref) => {
    const rawKey = typeof ref === 'string'
      ? ref
      : ref?.slug || ref?.itemId || ref?.id || ref?._id;
    const key = String(rawKey || '').trim().toLowerCase();
    if (!key || excludeKeys.has(key)) return;

    const match = byKey.get(key);
    if (!match) return;

    const uid = String(match._id || match.itemId || match.slug);
    if (seen.has(uid)) return;
    seen.add(uid);

    resolved.push(
      typeof ref === 'object' && ref !== null && 'quantity' in ref
        ? { ...match, comboQuantity: Number(ref.quantity) || 1 }
        : match
    );
  });

  return resolved;
}

/**
 * Resolve the full bidirectional/transitive colorway group connected to `product`,
 * so linking A -> [B, C, D] displays all 4 colorways on every product in that group.
 */
export function resolveColorwayCluster(product, catalog) {
  if (!product || !Array.isArray(catalog) || catalog.length === 0) {
    return [];
  }

  const byKey = buildCatalogLookup(catalog);
  const adjacency = new Map();

  const uidOf = (item) => String(item._id || item.itemId || item.slug || '');
  const connect = (a, b) => {
    if (!a || !b) return;
    const uidA = uidOf(a);
    const uidB = uidOf(b);
    if (!uidA || !uidB || uidA === uidB) return;
    if (!adjacency.has(uidA)) adjacency.set(uidA, []);
    if (!adjacency.has(uidB)) adjacency.set(uidB, []);
    if (!adjacency.get(uidA).some((x) => uidOf(x) === uidB)) adjacency.get(uidA).push(b);
    if (!adjacency.get(uidB).some((x) => uidOf(x) === uidA)) adjacency.get(uidB).push(a);
  };

  catalog.forEach((item) => {
    if (!item || item.isDeleted || !Array.isArray(item.linkedColorways)) return;
    item.linkedColorways.forEach((ref) => {
      const target = byKey.get(String(ref || '').trim().toLowerCase());
      if (target) connect(item, target);
    });
  });

  // Ensure current product's direct linkedColorways edges are also indexed
  const startNode = byKey.get(getProductKeys(product)[0]) || product;
  if (Array.isArray(product.linkedColorways)) {
    product.linkedColorways.forEach((ref) => {
      const target = byKey.get(String(ref || '').trim().toLowerCase());
      if (target) connect(startNode, target);
    });
  }

  const startUid = uidOf(startNode);
  const visited = new Set([startUid]);
  const queue = [startNode];
  const cluster = [];

  while (queue.length > 0) {
    const curr = queue.shift();
    const neighbors = adjacency.get(uidOf(curr)) || [];
    neighbors.forEach((next) => {
      const nextUid = uidOf(next);
      if (visited.has(nextUid)) return;
      visited.add(nextUid);
      cluster.push(next);
      queue.push(next);
    });
  }

  return cluster;
}
