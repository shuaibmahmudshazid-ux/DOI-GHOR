export type Language = "bn" | "en";

export interface BilingualText {
  bn: string;
  en: string;
}

export type DoiCategory = "mishti" | "tok" | "shahi" | "diet" | "cup";

export interface ProductVariant {
  id: string;
  label: BilingualText;
  weightGrams: number;
  price: number;
  stock: number;
}

export interface Product {
  id: string;
  slug: string;
  name: BilingualText;
  description: BilingualText;
  category: DoiCategory;
  badge?: BilingualText;
  imageUrl: string;
  featured: boolean;
  active: boolean;
  variants: ProductVariant[];
  createdAt: string;
}

export type UserRole = "member" | "admin";
export type MembershipTier = "classic" | "gold" | "royal";

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  address?: string;
  avatarUrl?: string;
  authProvider?: "local" | "google";
  role: UserRole;
  membershipTier: MembershipTier;
  discountPercent: number;
  loyaltyPoints: number;
  createdAt: string;
}

export interface StoredUser extends User {
  passwordHash: string;
}

export interface CartItem {
  productId: string;
  variantId: string;
  productName: BilingualText;
  variantLabel: BilingualText;
  imageUrl: string;
  unitPrice: number;
  quantity: number;
}

export type PaymentMethod = "cod" | "bkash" | "nagad" | "sslcommerz";
export type PaymentStatus = "pending" | "demo_authorized" | "paid";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  deliveryAddress: string;
  deliveryArea: "inside_dhaka" | "outside_dhaka";
  deliveryNote?: string;
  items: CartItem[];
  subtotal: number;
  memberDiscount: number;
  deliveryFee: number;
  total: number;
  pointsEarned: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentReference?: string;
  orderStatus: OrderStatus;
  createdAt: string;
}

export interface DatabaseSchema {
  products: Product[];
  users: StoredUser[];
  orders: Order[];
}
