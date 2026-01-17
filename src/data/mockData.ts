import { LaundryOrder, LaundryType, Customer, DashboardStats } from '@/types/laundry';

export const laundryTypes: LaundryType[] = [
  { id: '1', name: 'Regular Wash', pricePerKg: 35, description: 'Standard wash and fold service' },
  { id: '2', name: 'Dry Clean', pricePerKg: 75, description: 'Professional dry cleaning' },
  { id: '3', name: 'Wash & Iron', pricePerKg: 50, description: 'Wash, dry, and pressed' },
  { id: '4', name: 'Bedding & Linens', pricePerKg: 60, description: 'Sheets, blankets, curtains' },
  { id: '5', name: 'Delicates', pricePerKg: 80, description: 'Silk, wool, and delicate fabrics' },
];

export const customers: Customer[] = [
  { id: '1', name: 'Maria Santos', phone: '09171234567', email: 'maria@email.com', totalOrders: 12, createdAt: new Date('2024-01-15') },
  { id: '2', name: 'Juan Dela Cruz', phone: '09181234567', email: 'juan@email.com', totalOrders: 8, createdAt: new Date('2024-02-20') },
  { id: '3', name: 'Ana Reyes', phone: '09191234567', email: 'ana@email.com', totalOrders: 15, createdAt: new Date('2024-01-05') },
  { id: '4', name: 'Pedro Garcia', phone: '09201234567', email: 'pedro@email.com', totalOrders: 5, createdAt: new Date('2024-03-10') },
  { id: '5', name: 'Lisa Mendoza', phone: '09211234567', email: 'lisa@email.com', totalOrders: 20, createdAt: new Date('2023-12-01') },
];

export const laundryOrders: LaundryOrder[] = [
  { id: '1', customerId: '1', customerName: 'Maria Santos', customerPhone: '09171234567', laundryTypeId: '1', laundryTypeName: 'Regular Wash', weight: 5.5, priority: 'normal', status: 'pending', amount: 192.5, createdAt: new Date('2026-01-17T08:30:00') },
  { id: '2', customerId: '2', customerName: 'Juan Dela Cruz', customerPhone: '09181234567', laundryTypeId: '2', laundryTypeName: 'Dry Clean', weight: 3, priority: 'express', status: 'processing', amount: 225, createdAt: new Date('2026-01-17T09:15:00') },
  { id: '3', customerId: '3', customerName: 'Ana Reyes', customerPhone: '09191234567', laundryTypeId: '3', laundryTypeName: 'Wash & Iron', weight: 4, priority: 'normal', status: 'ready', amount: 200, createdAt: new Date('2026-01-16T14:00:00') },
  { id: '4', customerId: '4', customerName: 'Pedro Garcia', customerPhone: '09201234567', laundryTypeId: '1', laundryTypeName: 'Regular Wash', weight: 7, priority: 'rush', status: 'processing', amount: 245, createdAt: new Date('2026-01-17T10:00:00') },
  { id: '5', customerId: '5', customerName: 'Lisa Mendoza', customerPhone: '09211234567', laundryTypeId: '4', laundryTypeName: 'Bedding & Linens', weight: 10, priority: 'normal', status: 'claimed', amount: 600, createdAt: new Date('2026-01-15T11:30:00'), claimedAt: new Date('2026-01-16T16:00:00') },
  { id: '6', customerId: '1', customerName: 'Maria Santos', customerPhone: '09171234567', laundryTypeId: '5', laundryTypeName: 'Delicates', weight: 2, priority: 'express', status: 'pending', amount: 160, createdAt: new Date('2026-01-17T11:00:00') },
];

export const dashboardStats: DashboardStats = {
  totalOrders: 156,
  pendingOrders: 12,
  readyOrders: 8,
  todaySales: 2450,
  weeklyGrowth: 12.5,
};

export const weeklySalesData = [
  { day: 'Mon', sales: 1850 },
  { day: 'Tue', sales: 2100 },
  { day: 'Wed', sales: 1950 },
  { day: 'Thu', sales: 2300 },
  { day: 'Fri', sales: 2800 },
  { day: 'Sat', sales: 3200 },
  { day: 'Sun', sales: 2450 },
];
