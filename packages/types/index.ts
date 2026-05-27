export interface Tenant {
  id: string;
  name: string;
  slug: string;
  customDomain?: string;
  isActive: boolean;
  planId?: string;
  branding?: TenantBranding;
  createdAt: string;
}

export interface TenantBranding {
  id: string;
  tenantId: string;
  logoUrl?: string;
  faviconUrl?: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  fontFamily: string;
  welcomeMessage?: string;
  whatsapp?: string;
  instagram?: string;
}

export interface User {
  id: string;
  tenantId?: string;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl?: string;
  isActive: boolean;
  createdAt: string;
}

export type UserRole = 'SUPER_ADMIN' | 'TENANT_ADMIN' | 'MANAGER' | 'STAFF' | 'DELIVERER';

export interface Product {
  id: string;
  tenantId: string;
  categoryId?: string;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  isActive: boolean;
  isFeatured: boolean;
  type: ProductType;
  category?: Category;
  additionals?: Additional[];
  stockItem?: StockItem;
}

export type ProductType = 'FOOD' | 'DRINK' | 'DESSERT' | 'COMBO' | 'OTHER';

export interface Category {
  id: string;
  tenantId: string;
  name: string;
  description?: string;
  imageUrl?: string;
  sortOrder: number;
  isActive: boolean;
}

export interface Additional {
  id: string;
  productId: string;
  name: string;
  price: number;
  isActive: boolean;
  maxSelect: number;
}

export interface Order {
  id: string;
  tenantId: string;
  code: number;
  status: OrderStatus;
  type: OrderType;
  customerName?: string;
  customerPhone?: string;
  deliveryAddress?: string;
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  paymentMethod?: PaymentMethod;
  paymentStatus: PaymentStatus;
  notes?: string;
  items: OrderItem[];
  deliverer?: Deliverer;
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'READY'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export type OrderType = 'DELIVERY' | 'TAKEOUT' | 'DINE_IN';
export type PaymentMethod = 'CASH' | 'CREDIT_CARD' | 'DEBIT_CARD' | 'PIX' | 'MEAL_VOUCHER';
export type PaymentStatus = 'PENDING' | 'PAID' | 'REFUNDED';

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  product: Product;
  quantity: number;
  unitPrice: number;
  total: number;
  notes?: string;
}

export interface StockItem {
  id: string;
  productId: string;
  currentQuantity: number;
  minQuantity: number;
  unit: string;
}

export interface Deliverer {
  id: string;
  tenantId: string;
  name: string;
  phone?: string;
  vehicleType?: string;
  pixKey?: string;
  commission: number;
  isActive: boolean;
}

export interface DashboardSummary {
  today: { orders: number; revenue: number };
  month: { revenue: number };
  pendingOrders: number;
  lowStockItems: (StockItem & { product: Product })[];
  topProducts: { productId: string; productName: string; _sum: { quantity: number } }[];
}
