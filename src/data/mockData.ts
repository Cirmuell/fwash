import { LaundryOrder, LaundryType, Customer, DashboardStats } from '@/types/laundry';

export const laundryTypes: LaundryType[] = [
  { id: '1', name: 'Regular Wash', pricePerKg: 500, description: 'Standard wash and fold service' },
  { id: '2', name: 'Dry Clean', pricePerKg: 1200, description: 'Professional dry cleaning' },
  { id: '3', name: 'Wash & Iron', pricePerKg: 800, description: 'Wash, dry, and pressed' },
  { id: '4', name: 'Bedding & Linens', pricePerKg: 1000, description: 'Sheets, blankets, curtains' },
  { id: '5', name: 'Delicates', pricePerKg: 1500, description: 'Silk, wool, and delicate fabrics' },
];

export const customers: Customer[] = [
  { id: '1', name: 'Adebayo Johnson', phone: '08012345678', email: 'adebayo@email.com', address: '12 Victoria Island, Lagos', totalOrders: 12, createdAt: new Date('2024-01-15') },
  { id: '2', name: 'Chioma Okonkwo', phone: '08098765432', email: 'chioma@email.com', address: '45 Lekki Phase 1, Lagos', totalOrders: 8, createdAt: new Date('2024-02-20') },
  { id: '3', name: 'Emeka Eze', phone: '07061234567', email: 'emeka@email.com', address: '23 Ikeja GRA, Lagos', totalOrders: 15, createdAt: new Date('2024-01-05') },
  { id: '4', name: 'Fatima Ibrahim', phone: '09012345678', email: 'fatima@email.com', address: '78 Wuse 2, Abuja', totalOrders: 5, createdAt: new Date('2024-03-10') },
  { id: '5', name: 'Oluwaseun Adeola', phone: '08187654321', email: 'seun@email.com', address: '56 Yaba, Lagos', totalOrders: 20, createdAt: new Date('2023-12-01') },
];

export const laundryOrders: LaundryOrder[] = [
  { id: '1', customerId: '1', customerName: 'Adebayo Johnson', customerPhone: '08012345678', laundryTypeId: '1', laundryTypeName: 'Regular Wash', weight: 5.5, priority: 'normal', status: 'pending', amount: 2750, createdAt: new Date('2026-01-17T08:30:00') },
  { id: '2', customerId: '2', customerName: 'Chioma Okonkwo', customerPhone: '08098765432', laundryTypeId: '2', laundryTypeName: 'Dry Clean', weight: 3, priority: 'express', status: 'processing', amount: 5400, createdAt: new Date('2026-01-17T09:15:00') },
  { id: '3', customerId: '3', customerName: 'Emeka Eze', customerPhone: '07061234567', laundryTypeId: '3', laundryTypeName: 'Wash & Iron', weight: 4, priority: 'normal', status: 'ready', amount: 3200, createdAt: new Date('2026-01-16T14:00:00') },
  { id: '4', customerId: '4', customerName: 'Fatima Ibrahim', customerPhone: '09012345678', laundryTypeId: '1', laundryTypeName: 'Regular Wash', weight: 7, priority: 'rush', status: 'processing', amount: 7000, createdAt: new Date('2026-01-17T10:00:00') },
  { id: '5', customerId: '5', customerName: 'Oluwaseun Adeola', customerPhone: '08187654321', laundryTypeId: '4', laundryTypeName: 'Bedding & Linens', weight: 10, priority: 'normal', status: 'claimed', amount: 10000, createdAt: new Date('2026-01-15T11:30:00'), claimedAt: new Date('2026-01-16T16:00:00') },
  { id: '6', customerId: '1', customerName: 'Adebayo Johnson', customerPhone: '08012345678', laundryTypeId: '5', laundryTypeName: 'Delicates', weight: 2, priority: 'express', status: 'pending', amount: 4500, createdAt: new Date('2026-01-17T11:00:00') },
];

export const dashboardStats: DashboardStats = {
  totalOrders: 156,
  pendingOrders: 12,
  readyOrders: 8,
  todaySales: 45000,
  weeklyGrowth: 12.5,
};

export const weeklySalesData = [
  { day: 'Mon', sales: 35000 },
  { day: 'Tue', sales: 42000 },
  { day: 'Wed', sales: 38000 },
  { day: 'Thu', sales: 48000 },
  { day: 'Fri', sales: 56000 },
  { day: 'Sat', sales: 65000 },
  { day: 'Sun', sales: 45000 },
];
