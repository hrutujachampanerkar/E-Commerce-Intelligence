import type { AggregateMetrics, Customer, DateRange, Order, OrderStatus, Product, Region } from '../types';

/**
 * E-Commerce Intelligence — Deterministic Synthetic Demo Dataset
 * 1,000 customers, 100 products, 5,000 orders spanning 2024-01-01 to 2024-12-31.
 * Uses Mulberry32 PRNG (seed = 42) so values are identical on every reload.
 */
export const DATA_SEED = 42;
export const DATASET_END_DATE = new Date('2024-12-31T23:59:59');

function createRng(initialSeed: number) {
  let state = initialSeed;
  return function next(): number {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = createRng(DATA_SEED);
const randInt = (min: number, max: number) => Math.floor(rng() * (max - min + 1)) + min;
const pick = <T,>(items: readonly T[]): T => items[Math.floor(rng() * items.length)];

const cityPairs: Array<[string, Region]> = [
  ['New York', 'Northeast'],
  ['Los Angeles', 'West'],
  ['Chicago', 'Midwest'],
  ['Houston', 'South'],
  ['Phoenix', 'West'],
  ['Philadelphia', 'Northeast'],
  ['San Antonio', 'South'],
  ['San Diego', 'West'],
  ['Dallas', 'South'],
  ['San Jose', 'West'],
];

export const cities = cityPairs.map(([city]) => city);
export const regions: Region[] = ['Northeast', 'Midwest', 'South', 'West'];

export const categories = [
  'Electronics',
  'Clothing',
  'Home & Garden',
  'Sports & Outdoors',
  'Books',
  'Toys',
  'Food & Beverage',
  'Health & Beauty',
];

export const paymentMethods = [
  'Credit Card',
  'Debit Card',
  'PayPal',
  'Apple Pay',
  'Google Pay',
  'Bank Transfer',
  'Cash on Delivery',
  'Venmo',
];

export const orderStatuses: OrderStatus[] = [
  'Pending',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
  'Returned',
];

export const categoryColors: Record<string, string> = {
  Electronics: '#3b82f6',
  Clothing: '#10b981',
  'Home & Garden': '#f59e0b',
  'Sports & Outdoors': '#ef4444',
  Books: '#6366f1',
  Toys: '#8b5cf6',
  'Food & Beverage': '#ec4899',
  'Health & Beauty': '#06b6d4',
};

export const statusColors: Record<OrderStatus, string> = {
  Pending: '#f59e0b',
  Processing: '#fbbf24',
  Shipped: '#3b82f6',
  Delivered: '#10b981',
  Cancelled: '#6b7280',
  Returned: '#ef4444',
};

const firstNames = [
  'Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'Ethan',
  'Sophia', 'Mason', 'Isabella', 'Lucas', 'Mia', 'James',
];
const lastNames = [
  'Smith', 'Johnson', 'Brown', 'Garcia', 'Davis',
  'Wilson', 'Taylor', 'Clark', 'Walker', 'Hall',
];

const productBaseNames = [
  'Aurora Laptop', 'Pulse Earbuds', 'Nimbus Jacket', 'Everest Boots',
  'Garden Lantern', 'Trail Backpack', 'Atlas Novel', 'Pixel Puzzle',
  'Vela Coffee', 'Dew Face Cream', 'Cobalt Blender', 'Prism Camera',
  'Halo Watch', 'Flux Tablet', 'Nexus Console', 'Echo Speaker',
  'Iris Lamp', 'Zen Yoga Mat', 'Cocoa Truffles', 'Mint Serum',
];

export const customers: Customer[] = Array.from({ length: 1000 }, (_, i) => {
  const [city, region] = cityPairs[i % cityPairs.length];
  return {
    id: `CUST-${String(i + 1).padStart(4, '0')}`,
    name: `${pick(firstNames)} ${pick(lastNames)}`,
    city,
    region,
  };
});

export const products: Product[] = Array.from({ length: 100 }, (_, i) => {
  const cost = Number((15 + rng() * 480).toFixed(2));
  const price = Number((cost * (1.6 + rng() * 0.8)).toFixed(2));
  return {
    id: `PROD-${String(i + 1).padStart(3, '0')}`,
    name: `${productBaseNames[i % productBaseNames.length]} ${String.fromCharCode(65 + (i % 8))}`,
    category: categories[i % categories.length],
    cost,
    price,
    stock: randInt(10, 500),
  };
});

export const orders: Order[] = Array.from({ length: 5000 }, (_, i) => {
  const customer = customers[randInt(0, customers.length - 1)];
  const product = products[randInt(0, products.length - 1)];
  const quantity = randInt(1, 5);
  const month = randInt(0, 11);
  const day = randInt(1, 28);
  const orderDate = new Date(2024, month, day);
  const dateStr = `${orderDate.getFullYear()}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  const hasDiscount = rng() < 0.35;
  const discount = hasDiscount ? Number((rng() * 0.25).toFixed(2)) : null;
  const shippingFee = Number((5 + rng() * 10).toFixed(2));
  const subtotal = product.price * quantity * (1 - (discount ?? 0));
  const totalRevenue = Math.round(subtotal + shippingFee);
  const profit = Math.round(totalRevenue - product.cost * quantity);

  return {
    id: `ORD-${String(i + 1).padStart(5, '0')}`,
    orderDate,
    dateStr,
    customerId: customer.id,
    customerName: customer.name,
    productId: product.id,
    productName: product.name,
    category: product.category,
    quantity,
    price: product.price,
    discount,
    shippingFee,
    totalRevenue,
    profit,
    paymentMethod: pick(paymentMethods),
    city: customer.city,
    region: customer.region,
    status: pick(orderStatuses),
  };
}).sort((a, b) => a.orderDate.getTime() - b.orderDate.getTime());

export function getRegion(city: string): Region {
  const found = cityPairs.find(([name]) => name === city);
  return found ? found[1] : 'West';
}

export function formatCurrency(value: number): string {
  return `$${Math.round(value).toLocaleString('en-US')}`;
}

export function filterOrders(
  source: Order[],
  range: DateRange,
  category: string,
  region: string,
  status = 'All',
  search = ''
): Order[] {
  const days = Number(range);
  const cutoff = new Date(DATASET_END_DATE);
  cutoff.setDate(cutoff.getDate() - days);
  const query = search.trim().toLowerCase();

  return source.filter((order) => {
    if (range !== '365' && order.orderDate < cutoff) return false;
    if (category !== 'All' && order.category !== category) return false;
    if (region !== 'All' && order.region !== region) return false;
    if (status !== 'All' && order.status !== status) return false;
    if (query) {
      const matches =
        order.id.toLowerCase().includes(query) ||
        order.customerName.toLowerCase().includes(query) ||
        order.customerId.toLowerCase().includes(query) ||
        order.productName.toLowerCase().includes(query);
      if (!matches) return false;
    }
    return true;
  });
}

export function filterPreviousPeriod(
  source: Order[],
  range: DateRange,
  category: string,
  region: string
): Order[] {
  if (range === '365') return [];
  const days = Number(range);
  const currentStart = new Date(DATASET_END_DATE);
  currentStart.setDate(currentStart.getDate() - days);
  const previousStart = new Date(currentStart);
  previousStart.setDate(previousStart.getDate() - days);

  return source.filter((order) => {
    if (order.orderDate >= currentStart || order.orderDate < previousStart) return false;
    if (category !== 'All' && order.category !== category) return false;
    if (region !== 'All' && order.region !== region) return false;
    return true;
  });
}

export function aggregateOrders(list: Order[]): AggregateMetrics {
  const revenue = list.reduce((sum, o) => sum + o.totalRevenue, 0);
  const profit = list.reduce((sum, o) => sum + o.profit, 0);
  const uniqueCustomers = new Set(list.map((o) => o.customerId)).size;
  const aov = list.length ? revenue / list.length : 0;
  const margin = revenue > 0 ? (profit / revenue) * 100 : 0;

  return {
    revenue,
    profit,
    orders: list.length,
    customers: uniqueCustomers,
    aov,
    margin,
  };
}

export interface MonthlyPoint {
  key: string;
  month: string;
  revenue: number;
  profit: number;
  orders: number;
}

export function groupByMonth(list: Order[]): MonthlyPoint[] {
  const map = new Map<string, MonthlyPoint>();
  for (const order of list) {
    const key = order.dateStr.slice(0, 7);
    const month = order.orderDate.toLocaleString('en-US', { month: 'short' });
    const existing = map.get(key) ?? { key, month, revenue: 0, profit: 0, orders: 0 };
    existing.revenue += order.totalRevenue;
    existing.profit += order.profit;
    existing.orders += 1;
    map.set(key, existing);
  }
  return Array.from(map.values()).sort((a, b) => a.key.localeCompare(b.key));
}

export function groupByCategory(list: Order[]): Array<{ name: string; value: number }> {
  const map = new Map<string, number>();
  for (const order of list) {
    map.set(order.category, (map.get(order.category) ?? 0) + order.totalRevenue);
  }
  return Array.from(map.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

export function groupByRegion(list: Order[]): Array<{ name: string; revenue: number; orders: number }> {
  const map = new Map<string, { name: string; revenue: number; orders: number }>();
  for (const order of list) {
    const entry = map.get(order.region) ?? { name: order.region, revenue: 0, orders: 0 };
    entry.revenue += order.totalRevenue;
    entry.orders += 1;
    map.set(order.region, entry);
  }
  return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
}

export function groupByPayment(list: Order[]): Array<{ name: string; orders: number; revenue: number }> {
  const map = new Map<string, { name: string; orders: number; revenue: number }>();
  for (const order of list) {
    const entry = map.get(order.paymentMethod) ?? { name: order.paymentMethod, orders: 0, revenue: 0 };
    entry.orders += 1;
    entry.revenue += order.totalRevenue;
    map.set(order.paymentMethod, entry);
  }
  return Array.from(map.values()).sort((a, b) => b.orders - a.orders);
}

export interface ProductPerformance {
  id: string;
  name: string;
  category: string;
  revenue: number;
  profit: number;
  quantity: number;
  orders: number;
  margin: number;
}

export function getProductPerformance(list: Order[]): ProductPerformance[] {
  const map = new Map<string, ProductPerformance>();
  for (const order of list) {
    const entry = map.get(order.productId) ?? {
      id: order.productId,
      name: order.productName,
      category: order.category,
      revenue: 0,
      profit: 0,
      quantity: 0,
      orders: 0,
      margin: 0,
    };
    entry.revenue += order.totalRevenue;
    entry.profit += order.profit;
    entry.quantity += order.quantity;
    entry.orders += 1;
    map.set(order.productId, entry);
  }
  return Array.from(map.values())
    .map((item) => ({
      ...item,
      margin: item.revenue > 0 ? Math.round((item.profit / item.revenue) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);
}

export const datasetValidation = (() => {
  const customerIdSet = new Set(customers.map((c) => c.id));
  const productIdSet = new Set(products.map((p) => p.id));
  const orderIdSet = new Set<string>();
  let duplicates = 0;
  let orphanReferences = 0;
  let nullDiscounts = 0;
  let invalidValues = 0;

  for (const order of orders) {
    if (orderIdSet.has(order.id)) duplicates += 1;
    orderIdSet.add(order.id);
    if (!customerIdSet.has(order.customerId) || !productIdSet.has(order.productId)) {
      orphanReferences += 1;
    }
    if (order.discount === null) nullDiscounts += 1;
    if (order.totalRevenue <= 0 || order.quantity < 1 || order.quantity > 5) {
      invalidValues += 1;
    }
  }

  return {
    totalRecords: orders.length,
    duplicates,
    orphanReferences,
    nullDiscounts,
    nullDiscountPct: Number(((nullDiscounts / orders.length) * 100).toFixed(1)),
    invalidValues,
    referentialIntegrityPct: Number((((orders.length - orphanReferences) / orders.length) * 100).toFixed(1)),
  };
})();