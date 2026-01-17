export type LaundryStatus = 'pending' | 'processing' | 'ready' | 'claimed';
export type LaundryPriority = 'normal' | 'express' | 'rush';

export interface LaundryType {
  id: string;
  name: string;
  pricePerKg: number;
  description?: string;
}

export interface LaundryOrder {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone?: string;
  laundryTypeId: string;
  laundryTypeName: string;
  weight: number;
  priority: LaundryPriority;
  status: LaundryStatus;
  amount: number;
  createdAt: Date;
  claimedAt?: Date;
}

export interface Customer {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  address?: string;
  totalOrders: number;
  createdAt: Date;
}

export interface DailySales {
  date: string;
  total: number;
  orderCount: number;
}

export interface DashboardStats {
  totalOrders: number;
  pendingOrders: number;
  readyOrders: number;
  todaySales: number;
  weeklyGrowth: number;
}
