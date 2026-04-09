// Mock data for the dashboard

export interface Order {
  id: string;
  customerEmail: string;
  customerName: string;
  paymentType: "COD" | "Online";
  address: string;
  totalAmount: number;
  items: OrderItem[];
  status: "Pending" | "Confirmed" | "Packing" | "Order Pickup" | "Delivered" | "Cancelled";
  createdAt: string;
}

export interface OrderItem {
  productName: string;
  quantity: number;
  price: number;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  stock: number;
  price: number;
  status: "Active" | "Inactive";
  imageUrl?: string;
}

export interface Category {
  id: string;
  name: string;
  productCount: number;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  totalOrders: number;
  totalSpent: number;
  joinedDate: string;
}

// Orders
export const mockOrders: Order[] = [];

// Products
export const mockProducts: Product[] = [];

// Categories
export const mockCategories: Category[] = [];

// Customers
export const mockCustomers: Customer[] = [];

// Monthly revenue data for charts
export const monthlyRevenueData = [
  { month: "Oct", revenue: 0 },
  { month: "Nov", revenue: 0 },
  { month: "Dec", revenue: 0 },
  { month: "Jan", revenue: 0 },
  { month: "Feb", revenue: 0 },
  { month: "Mar", revenue: 0 },
];

// Orders by status data
export const ordersByStatusData = [
  { name: "Delivered", value: 0, fill: "#10b981" },
  { name: "Processing", value: 0, fill: "#3b82f6" },
  { name: "Pending", value: 0, fill: "#f59e0b" },
  { name: "Cancelled", value: 0, fill: "#ef4444" },
];

// Users by role data
export const usersByRoleData = [
  { name: "Customers", value: 0, fill: "#8b5cf6" },
  { name: "Vendors", value: 0, fill: "#06b6d4" },
  { name: "Admins", value: 0, fill: "#f59e0b" },
];
