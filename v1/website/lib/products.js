import { convexClient } from './convex';
import { initDb } from './mongodb';
import { normalizeStoreProduct, isProductStockOut } from './productStatus';

const MOCK_PRODUCTS = [
  {
    _id: "mock-dusty",
    itemId: "dusty-fade-baggy-jeans",
    name: "Dusty Fade Baggy Jeans / Unisex",
    mainImage: "/home/b1.webp",
    category: "apparel",
    price: 3200,
    listedPrice: 4000,
    inStock: true,
    color: "Vintage Grey",
    availableSizes: ["S", "M", "L", "XL"],
    sizeStock: { "S": 10, "M": 0, "L": 8, "XL": 4 }
  },
  {
    _id: "mock-black",
    itemId: "black-fade-baggy-jeans",
    name: "Black Fade Baggy Jeans / Unisex",
    mainImage: "/home/b2.webp",
    category: "apparel",
    price: 3000,
    listedPrice: 6000,
    inStock: true,
    color: "Faded Black",
    availableSizes: ["S", "M", "L", "XL"],
    sizeStock: { "S": 0, "M": 12, "L": 6, "XL": 3 }
  },
  {
    _id: "mock-glacier",
    itemId: "glacier-wash-baggy-jeans",
    name: "Glacier Wash Baggy Jeans / Unisex",
    mainImage: "/home/b3.webp",
    category: "apparel",
    price: 3400,
    listedPrice: 4250,
    inStock: true,
    color: "Glacier Blue",
    availableSizes: ["S", "M", "L", "XL"],
    sizeStock: { "S": 5, "M": 7, "L": 0, "XL": 2 }
  }
];

function filterProducts(products, { category, search } = {}) {
  let result = products;

  if (category && category !== 'All') {
    const normalizedCategory = category.toLowerCase().trim();
    result = result.filter((p) => {
      const pCat = (p.category || '').toLowerCase().trim();
      if (normalizedCategory === 'apparel' || normalizedCategory === 'apparel / clothing') {
        return pCat === 'apparel' || pCat === 'apparel / clothing';
      }
      return pCat === normalizedCategory;
    });
  }

  if (search) {
    const normalizedSearch = search.toLowerCase().trim();
    result = result.filter(
      (p) =>
        (p.name || '').toLowerCase().includes(normalizedSearch) ||
        (p.itemId || '').toLowerCase().includes(normalizedSearch) ||
        (p.description || '').toLowerCase().includes(normalizedSearch)
    );
  }

  return result;
}

export async function getAllProducts({ category, search } = {}) {
  // 1. Prefer MongoDB so admin active/inactive & stock edits reflect immediately on storefront
  try {
    const db = await initDb();
    const rawMongoProducts = await db
      .collection('products')
      .find({ isDeleted: { $ne: true } })
      .sort({ createdAt: -1 })
      .toArray();

    if (rawMongoProducts.length > 0) {
      const normalized = rawMongoProducts.map(normalizeStoreProduct);
      return filterProducts(normalized, { category, search });
    }
  } catch (mongoErr) {
    console.warn('MongoDB product lookup failed, trying Convex:', mongoErr?.message || mongoErr);
  }

  // 2. Fallback to Convex if MongoDB has no products or is unavailable
  try {
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Convex query timeout')), 2500)
    );
    const rawConvexProducts = await Promise.race([
      convexClient.query('webStore:getAllProducts', { limit: 1000 }),
      timeoutPromise,
    ]);

    const normalized = rawConvexProducts
      .filter((p) => !p.isDeleted)
      .map(normalizeStoreProduct);

    return filterProducts(normalized, { category, search });
  } catch (error) {
    console.error('Failed to fetch products from Convex, falling back to mock data:', error?.message || error);
    return filterProducts([...MOCK_PRODUCTS], { category, search });
  }
}

export async function getProductById(id) {
  if (!id) return null;

  // 1. Check MongoDB first so inactive/out-of-stock status matches storefront & admin
  try {
    const db = await initDb();
    const rawProduct = await db.collection('products').findOne({
      isDeleted: { $ne: true },
      $or: [{ itemId: id }, { slug: id }, { id }, { _id: id }],
    });
    if (rawProduct) {
      return normalizeStoreProduct(rawProduct);
    }
  } catch (mongoErr) {
    console.warn('MongoDB single product lookup failed, trying Convex:', mongoErr?.message || mongoErr);
  }

  // 2. Fast direct query by itemId from Convex
  try {
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Convex single query timeout')), 1500)
    );
    const directProduct = await Promise.race([
      convexClient.query('webStore:getProductByItemId', { itemId: id }),
      timeoutPromise,
    ]);
    if (directProduct && !directProduct.isDeleted) {
      return normalizeStoreProduct(directProduct);
    }
  } catch (e) {
    // Fall back to catalog scan
  }

  // 3. Fallback scan for _id, slug, or normalized name
  const products = await getAllProducts();
  const lowerId = String(id).toLowerCase().trim();
  return products.find(p =>
    p.itemId === id ||
    p._id === id ||
    (p.itemId && String(p.itemId).toLowerCase() === lowerId) ||
    (p._id && String(p._id).toLowerCase() === lowerId) ||
    (p.name && (
      p.name.toLowerCase() === lowerId ||
      p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') === lowerId
    ))
  ) || null;
}

/**
 * Enriches an order document with `isPreOrder` flags on the order and any item whose product is Stock Out.
 * Once released from Pre-Order (preOrderReleased === true or past-dispatch fulfillment stage), clears active pre-order flags.
 */
export async function enrichOrderPreOrderState(order) {
  if (!order || !Array.isArray(order.items) || order.items.length === 0) return order;

  const fStatus = String(order.fulfillmentStatus || order.status || '').toLowerCase().trim();
  const pastPreOrder = [
    'pickup_scheduled',
    'manifested',
    'picked_up',
    'in_transit',
    'shipped',
    'out_for_delivery',
    'delivered',
    'rto',
    'cancelled',
    'canceled',
  ].includes(fStatus);

  if (order.preOrderReleased === true || pastPreOrder) {
    return {
      ...order,
      isPreOrder: false,
      items: order.items.map((it) => ({ ...it, isPreOrder: false })),
    };
  }

  if (order.isPreOrder && order.items.every((it) => it.isPreOrder)) return order;

  try {
    const catalog = await getAllProducts();
    const stockOutIds = new Set(
      catalog
        .filter((p) => isProductStockOut(p))
        .flatMap((p) => [p.itemId, p._id, p.slug].filter(Boolean).map(String))
    );

    const items = order.items.map((it) => {
      const idCandidates = [it.productId, it.itemId, it.id, it._id].filter(Boolean).map(String);
      const matchedStockOut = idCandidates.some((id) => stockOutIds.has(id));
      if (it.isPreOrder || matchedStockOut) {
        return { ...it, isPreOrder: true };
      }
      return it;
    });

    const isPreOrder = Boolean(order.isPreOrder || items.some((it) => it.isPreOrder));
    return { ...order, items, ...(isPreOrder ? { isPreOrder: true } : {}) };
  } catch {
    return order;
  }
}
