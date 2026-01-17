import { StatsCard } from "@/components/dashboard/StatsCard";
import { RecentOrders } from "@/components/dashboard/RecentOrders";
import { SalesChart } from "@/components/dashboard/SalesChart";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { dashboardStats } from "@/data/mockData";
import { ShoppingBag, Clock, CheckCircle2, Wallet } from "lucide-react";

export default function Dashboard() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome back! Here's what's happening today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Orders"
          value={dashboardStats.totalOrders}
          subtitle="This month"
          icon={ShoppingBag}
          variant="primary"
          trend={{ value: dashboardStats.weeklyGrowth, isPositive: true }}
        />
        <StatsCard
          title="Pending Orders"
          value={dashboardStats.pendingOrders}
          subtitle="Awaiting processing"
          icon={Clock}
          variant="warning"
        />
        <StatsCard
          title="Ready for Pickup"
          value={dashboardStats.readyOrders}
          subtitle="Notify customers"
          icon={CheckCircle2}
          variant="success"
        />
        <StatsCard
          title="Today's Sales"
          value={`₱${dashboardStats.todaySales.toLocaleString()}`}
          subtitle="From 23 orders"
          icon={Wallet}
          variant="primary"
          trend={{ value: 8.2, isPositive: true }}
        />
      </div>

      {/* Charts and Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SalesChart />
        </div>
        <div>
          <QuickActions />
        </div>
      </div>

      {/* Recent Orders */}
      <RecentOrders />
    </div>
  );
}
