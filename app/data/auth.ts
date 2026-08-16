export interface User {
  id: string;
  fullName: string;
  email: string;
}

export interface Order {
  id: string;
  date: string;
  items: CartItem[];
  total: number;
  shipping: ShippingInfo;
  status: "pending" | "paid" | "shipped" | "delivered";
}

export interface ShippingInfo {
  fullName: string;
  email: string;
  address: string;
  city: string;
  province: string;
  zipCode: string;
  phone: string;
}

export interface CartItem {
  id: number;
  title: string;
  price: number;
  quantity: number;
  image: string;
}

export const USERS_KEY = "shopee_users"
export const SESSION_KEY = "shopee_session"
export const ORDERS_KEY = "shopee_orders"
