export type ThemeMode = 'dark' | 'light';
export type DateRange = '30' | '90' | '180' | '365';

export type Region = 'Northeast' | 'Midwest' | 'South' | 'West';

export type OrderStatus =
  | 'Pending'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled'
  | 'Returned';

export interface Customer {
  id: string;
  name: string;
  city: string;
  region: Region;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  cost: number;
  price: number;
  stock: number;
}

export interface Order {
  id: string;
  orderDate: Date;
  dateStr: string;
  customerId: string;
  customerName: string;
  productId: string;
  productName: string;
  category: string;
  quantity: number;
  price: number;
  discount: number | null;
  shippingFee: number;
  totalRevenue: number;
  profit: number;
  paymentMethod: string;
  city: string;
  region: Region;
  status: OrderStatus;
}

export interface FilterState {
  range: DateRange;
  category: string;
  region: string;
}

export interface AggregateMetrics {
  revenue: number;
  profit: number;
  orders: number;
  customers: number;
  aov: number;
  margin: number;
}
