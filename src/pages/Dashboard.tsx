import { StatsCard } from "@/components/dashboard/StatsCard";
import { RecentOrders } from "@/components/dashboard/RecentOrders";
import { SalesChart } from "@/components/dashboard/SalesChart";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";
import { TopServices } from "@/components/dashboard/TopServices";
import { dashboardStats } from "@/data/mockData";
import { ShoppingBag, Clock, CheckCircle2, Wallet, TrendingUp, Users } from "lucide-react";

export default function Dashboard() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Welcome back! Here's what's happening today.</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 px-3 py-1.5 rounded-lg">
          <TrendingUp className="h-4 w-4 text-success" />
          <span>Business is up <span className="text-success font-medium">12.5%</span> this week</span>
        </div>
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
          link="/orders"
        />
        <StatsCard
          title="Pending Orders"
          value={dashboardStats.pendingOrders}
          subtitle="Awaiting processing"
          icon={Clock}
          variant="warning"
          link="/orders"
        />
        <StatsCard
          title="Ready for Pickup"
          value={dashboardStats.readyOrders}
          subtitle="Notify customers"
          icon={CheckCircle2}
          variant="success"
          link="/orders"
        />
        <StatsCard
          title="Today's Sales"
          value={`₱${dashboardStats.todaySales.toLocaleString()}`}
          subtitle="From 23 orders"
          icon={Wallet}
          variant="primary"
          trend={{ value: 8.2, isPositive: true }}
          link="/reports"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Sales Chart */}
        <div className="lg:col-span-2">
          <SalesChart />
        </div>
        
        {/* Right Column - Quick Actions */}
        <div className="space-y-6">
          <QuickActions />
          <ActivityFeed />
        </div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders - Takes 2 columns */}
        <div className="lg:col-span-2">
          <RecentOrders />
        </div>
        
        {/* Top Services */}
        <div>
          <TopServices />
        </div>
      </div>
    </div>
  );
}
