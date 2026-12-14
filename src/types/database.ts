export type AdminRoleType = "SUPER_ADMIN" | "ADMIN" | "EDITOR";
export type ProductStatus = "draft" | "active" | "archived";
export type OrderStatus =
  | "pending_payment"
  | "payment_review"
  | "paid"
  | "processing"
  | "shipped"
  | "completed"
  | "cancelled"
  | "refunded";
export type PaymentStatus = "pending" | "paid" | "failed" | "expired" | "refunded";
export type ShippingStatus =
  | "pending"
  | "packed"
  | "shipped"
  | "in_transit"
  | "delivered"
  | "returned";
export type ArticleStatus = "draft" | "scheduled" | "published";
export type SubmissionStatus =
  | "pending"
  | "under_review"
  | "approved"
  | "rejected"
  | "published";
export type OrderSource = "website" | "whatsapp";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserAddress {
  id: string;
  user_id: string;
  label: string;
  recipient_name: string;
  whatsapp_number: string;
  province: string;
  city: string;
  district: string;
  full_address: string;
  postal_code: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminRole {
  id: string;
  user_id: string;
  role: AdminRoleType;
  assigned_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Collection {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  cover_image_url: string | null;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string;
  base_price: number;
  discount_price: number | null;
  status: ProductStatus;
  is_featured: boolean;
  is_new_arrival: boolean;
  meta_title: string | null;
  meta_description: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  image_url: string;
  alt_text: string;
  sort_order: number;
  is_primary: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  sku: string;
  size: string;
  color: string;
  color_hex: string | null;
  price_override: number | null;
  stock_quantity: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CollectionProduct {
  id: string;
  collection_id: string;
  product_id: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Promotion {
  id: string;
  name: string;
  code: string | null;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  min_purchase: number;
  starts_at: string | null;
  ends_at: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Wishlist {
  id: string;
  user_id: string;
  product_id: string;
  created_at: string;
  updated_at: string;
}

export interface Cart {
  id: string;
  user_id: string | null;
  guest_token: string | null;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  id: string;
  cart_id: string;
  variant_id: string;
  quantity: number;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string | null;
  access_token_hash: string | null;
  customer_name: string;
  customer_whatsapp: string;
  customer_email: string | null;
  province: string;
  city: string;
  district: string;
  full_address: string;
  postal_code: string;
  order_notes: string | null;
  subtotal: number;
  discount_total: number;
  shipping_cost: number;
  grand_total: number;
  status: OrderStatus;
  source: OrderSource;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  product_name_snapshot: string;
  sku_snapshot: string;
  size_snapshot: string;
  color_snapshot: string;
  unit_price_snapshot: number;
  quantity: number;
  line_total: number;
  created_at: string;
  updated_at: string;
}

export interface Payment {
  id: string;
  order_id: string;
  provider: string;
  payment_method: string;
  external_reference: string | null;
  amount: number;
  status: PaymentStatus;
  proof_image_url: string | null;
  paid_at: string | null;
  raw_payload: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

export interface Shipment {
  id: string;
  order_id: string;
  courier: string;
  service: string;
  shipping_cost: number;
  tracking_number: string | null;
  status: ShippingStatus;
  shipped_at: string | null;
  delivered_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderStatusHistory {
  id: string;
  order_id: string;
  from_status: OrderStatus | null;
  to_status: OrderStatus;
  changed_by: string | null;
  note: string | null;
  created_at: string;
  updated_at: string;
}

export interface InventoryLog {
  id: string;
  variant_id: string;
  order_id: string | null;
  delta: number;
  previous_stock: number;
  new_stock: number;
  reason: string;
  actor_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface ArticleCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Article {
  id: string;
  category_id: string | null;
  author_id: string | null;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image_url: string | null;
  status: ArticleStatus;
  is_featured: boolean;
  published_at: string | null;
  scheduled_at: string | null;
  meta_title: string | null;
  meta_description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Lookbook {
  id: string;
  title: string;
  slug: string;
  description: string;
  cover_image_url: string | null;
  gallery_images: string[];
  collection_id: string | null;
  related_product_ids: string[];
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CommunitySubmission {
  id: string;
  submitter_name: string;
  contact_info: string;
  title: string;
  description: string;
  artwork_path: string;
  public_artwork_url: string | null;
  status: SubmissionStatus;
  is_spotlight: boolean;
  moderator_notes: string | null;
  moderated_by: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SiteSetting {
  id: string;
  key: string;
  value: Record<string, unknown>;
  is_public: boolean;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ActivityLog {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}
