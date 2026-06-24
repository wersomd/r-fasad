export interface Category {
  id: number;
  slug: string;
  name: string;
  description: string;
  icon: string;
  sort: number;
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  slug: string;
  category_id: number | null;
  price: number;
  old_price: number | null;
  unit: string;
  stock: number;
  image: string;
  description: string;
  featured: number;
  created_at: string;
}

export interface ProductWithCategory extends Product {
  category_name: string | null;
  category_slug: string | null;
}

export type OrderStatus = "new" | "processing" | "done" | "cancelled";

export interface Order {
  id: number;
  customer_name: string;
  phone: string;
  address: string;
  comment: string;
  status: OrderStatus;
  total: number;
  created_at: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number | null;
  name: string;
  price: number;
  qty: number;
  unit: string;
}

export interface OrderWithItems extends Order {
  items: OrderItem[];
}

export interface CartLine {
  id: number;
  name: string;
  price: number;
  unit: string;
  image: string;
  qty: number;
  stock: number;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new: "Новый",
  processing: "В работе",
  done: "Выполнен",
  cancelled: "Отменён",
};
