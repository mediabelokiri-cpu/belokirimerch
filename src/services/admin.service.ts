import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type {
  ActivityLog,
  AdminRoleType,
  Category,
  Collection,
  InventoryLog,
  Order,
  OrderItem,
  OrderStatusHistory,
  Payment,
  Product,
  ProductImage,
  ProductVariant,
  Profile,
  Promotion,
  Shipment,
} from "@/types/database";

export interface AdminOverviewStats {
  totalSales: number;
  totalOrders: number;
  pendingOrders: number;
  totalProducts: number;
  lowStockVariants: Array<
    ProductVariant & { product_name: string; product_id: string }
  >;
  recentOrders: Order[];
  dailySales: Array<{ date: string; total: number; count: number }>;
}

export async function logAdminActivity(
  actorId: string,
  action: string,
  entityType: string,
  entityId: string | null,
  metadata: Record<string, unknown> = {}
): Promise<void> {
  const admin = createSupabaseAdminClient();
  await admin.from("activity_logs").insert({
    actor_id: actorId,
    action,
    entity_type: entityType,
    entity_id: entityId,
    metadata,
  });
}

export async function getAdminOverviewStats(): Promise<AdminOverviewStats> {
  const admin = createSupabaseAdminClient();

  const [
    { data: ordersData },
    { count: productsCount },
    { data: lowStockData },
  ] = await Promise.all([
    admin
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200),
    admin.from("products").select("id", { count: "exact", head: true }),
    admin
      .from("product_variants")
      .select("*, products(id, name)")
      .eq("is_active", true)
      .lte("stock_quantity", 5)
      .order("stock_quantity", { ascending: true })
      .limit(12),
  ]);

  const orders = (ordersData ?? []) as Order[];
  const paidStatuses = new Set(["paid", "processing", "shipped", "completed"]);
  const pendingStatuses = new Set(["pending_payment", "payment_review"]);

  let totalSales = 0;
  let pendingOrders = 0;
  const dailyMap = new Map<string, { total: number; count: number }>();

  for (const order of orders) {
    if (pendingStatuses.has(order.status)) {
      pendingOrders += 1;
    }
    if (paidStatuses.has(order.status)) {
      const amt = Number(order.grand_total);
      totalSales += amt;
      const dayKey = order.created_at.slice(0, 10);
      const prev = dailyMap.get(dayKey) ?? { total: 0, count: 0 };
      dailyMap.set(dayKey, { total: prev.total + amt, count: prev.count + 1 });
    }
  }

  const lowStockVariants = (lowStockData ?? []).map((row) => {
    const joined = row as ProductVariant & {
      products?: { id: string; name: string } | null;
    };
    return {
      ...joined,
      product_name: joined.products?.name ?? "Unknown",
      product_id: joined.products?.id ?? joined.product_id,
    };
  });

  const dailySales = Array.from(dailyMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-7)
    .map(([date, info]) => ({ date, total: info.total, count: info.count }));

  return {
    totalSales,
    totalOrders: orders.length,
    pendingOrders,
    totalProducts: productsCount ?? 0,
    lowStockVariants,
    recentOrders: orders.slice(0, 8),
    dailySales,
  };
}

export async function getAdminProductsList() {
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from("products")
    .select("*, categories(name), product_images(*), product_variants(*)")
    .order("created_at", { ascending: false });

  return (data ?? []) as Array<
    Product & {
      categories?: { name: string } | null;
      product_images?: ProductImage[];
      product_variants?: ProductVariant[];
    }
  >;
}

export async function getAdminProductDetail(productId: string) {
  const admin = createSupabaseAdminClient();
  const [{ data: product }, { data: categories }, { data: collections }, { data: colLinks }, { data: invLogs }] =
    await Promise.all([
      admin
        .from("products")
        .select("*, product_images(*), product_variants(*)")
        .eq("id", productId)
        .maybeSingle(),
      admin.from("categories").select("*").order("sort_order", { ascending: true }),
      admin.from("collections").select("*").order("sort_order", { ascending: true }),
      admin
        .from("collection_products")
        .select("collection_id")
        .eq("product_id", productId),
      admin
        .from("inventory_logs")
        .select("*, product_variants!inner(product_id, sku)")
        .eq("product_variants.product_id", productId)
        .order("created_at", { ascending: false })
        .limit(20),
    ]);

  if (!product) return null;

  return {
    product: product as Product & {
      product_images: ProductImage[];
      product_variants: ProductVariant[];
    },
    categories: (categories ?? []) as Category[],
    collections: (collections ?? []) as Collection[],
    assignedCollectionIds: (colLinks ?? []).map(
      (r) => (r as { collection_id: string }).collection_id
    ),
    inventoryLogs: (invLogs ?? []) as Array<
      InventoryLog & { product_variants?: { sku: string } }
    >,
  };
}

export async function getAdminTaxonomyData() {
  const admin = createSupabaseAdminClient();
  const [{ data: categories }, { data: collections }, { data: promotions }] =
    await Promise.all([
      admin.from("categories").select("*").order("sort_order", { ascending: true }),
      admin.from("collections").select("*").order("sort_order", { ascending: true }),
      admin.from("promotions").select("*").order("created_at", { ascending: false }),
    ]);

  return {
    categories: (categories ?? []) as Category[],
    collections: (collections ?? []) as Collection[],
    promotions: (promotions ?? []) as Promotion[],
  };
}

export async function getAdminOrdersList(filters: {
  q?: string;
  status?: string;
}) {
  const admin = createSupabaseAdminClient();
  let query = admin
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  if (filters.status) {
    query = query.eq("status", filters.status);
  }

  const { data } = await query;
  const rows = (data ?? []) as Order[];
  const q = filters.q?.trim().toLowerCase() ?? "";

  if (!q) return rows;
  return rows.filter(
    (o) =>
      o.order_number.toLowerCase().includes(q) ||
      o.customer_name.toLowerCase().includes(q) ||
      o.customer_whatsapp.toLowerCase().includes(q)
  );
}

export async function getAdminOrderDetail(orderId: string) {
  const admin = createSupabaseAdminClient();
  const [{ data: order }, { data: items }, { data: payments }, { data: shipment }, { data: history }] =
    await Promise.all([
      admin.from("orders").select("*").eq("id", orderId).maybeSingle(),
      admin.from("order_items").select("*").eq("order_id", orderId),
      admin
        .from("payments")
        .select("*")
        .eq("order_id", orderId)
        .order("created_at", { ascending: false }),
      admin.from("shipments").select("*").eq("order_id", orderId).maybeSingle(),
      admin
        .from("order_status_history")
        .select("*")
        .eq("order_id", orderId)
        .order("created_at", { ascending: false }),
    ]);

  if (!order) return null;

  const paymentRows = (payments ?? []) as Payment[];
  let proofSignedUrl: string | null = null;
  const proofPath = paymentRows[0]?.proof_image_url;
  if (proofPath) {
    const { data: signed } = await admin.storage
      .from("payment-proofs")
      .createSignedUrl(proofPath, 60 * 15);
    proofSignedUrl = signed?.signedUrl ?? null;
  }

  return {
    order: order as Order,
    items: (items ?? []) as OrderItem[],
    payments: paymentRows,
    shipment: (shipment as Shipment | null) ?? null,
    history: (history ?? []) as OrderStatusHistory[],
    proofSignedUrl,
  };
}

export async function getAdminCustomersList() {
  const admin = createSupabaseAdminClient();
  const [{ data: profiles }, { data: orders }] = await Promise.all([
    admin.from("profiles").select("*").order("created_at", { ascending: false }),
    admin.from("orders").select("id, user_id, grand_total, status, created_at"),
  ]);

  const ordersByUser = new Map<
    string,
    { count: number; totalSpent: number; lastOrderAt: string | null }
  >();
  for (const ord of (orders ?? []) as Array<
    Pick<Order, "id" | "user_id" | "grand_total" | "status" | "created_at">
  >) {
    if (!ord.user_id) continue;
    const prev = ordersByUser.get(ord.user_id) ?? {
      count: 0,
      totalSpent: 0,
      lastOrderAt: null,
    };
    const isPaid = ["paid", "processing", "shipped", "completed"].includes(
      ord.status
    );
    ordersByUser.set(ord.user_id, {
      count: prev.count + 1,
      totalSpent: prev.totalSpent + (isPaid ? Number(ord.grand_total) : 0),
      lastOrderAt:
        !prev.lastOrderAt || ord.created_at > prev.lastOrderAt
          ? ord.created_at
          : prev.lastOrderAt,
    });
  }

  return ((profiles ?? []) as Profile[]).map((p) => ({
    profile: p,
    stats: ordersByUser.get(p.id) ?? {
      count: 0,
      totalSpent: 0,
      lastOrderAt: null,
    },
  }));
}

export async function getAdminUsersAndRoles() {
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from("admin_roles")
    .select("id, user_id, role, created_at, profiles!admin_roles_user_id_fkey(email, full_name)")
    .order("created_at", { ascending: true });

  return (data ?? []) as unknown as Array<{
    id: string;
    user_id: string;
    role: AdminRoleType;
    created_at: string;
    profiles?: { email: string; full_name: string } | null;
  }>;
}

export async function getAdminActivityLogs() {
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from("activity_logs")
    .select("*, profiles(email, full_name)")
    .order("created_at", { ascending: false })
    .limit(100);

  return (data ?? []) as Array<
    ActivityLog & { profiles?: { email: string; full_name: string } | null }
  >;
}

export async function getAllSiteSettingsForAdmin() {
  const admin = createSupabaseAdminClient();
  const { data } = await admin.from("site_settings").select("key, value");
  const map = new Map<string, Record<string, unknown>>();
  for (const row of data ?? []) {
    if (row.key && row.value && typeof row.value === "object") {
      map.set(row.key, row.value as Record<string, unknown>);
    }
  }
  return map;
}
