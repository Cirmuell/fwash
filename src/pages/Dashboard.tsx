import { StatsCard } from "@/components/dashboard/StatsCard";
import { RecentOrders } from "@/components/dashboard/RecentOrders";
import { SalesChart } from "@/components/dashboard/SalesChart";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";
import { TopServices } from "@/components/dashboard/TopServices";
import { useDashboardStats } from "@/hooks/useDashboardStats";
import { ShoppingCart, Wallet, Users, Clock, LayoutDashboard } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/layout/PageHeader";

export default function Dashboard() {
  const { stats, isLoading } = useDashboardStats();

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <PageHeader
        icon={LayoutDashboard}
        title="Dashboard"
        description="Welcome back! Here's your business overview."
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {isLoading ? (
          [...Array(4)].map((_, i) => (
            <div key={i} className="bg-card rounded-xl p-4 sm:p-5 shadow-card border border-border/50">
              <div className="flex items-start justify-between">
                <Skeleton className="h-12 w-12 rounded-xl" />
                <div className="space-y-2 flex-1 ml-3 text-right">
                  <Skeleton className="h-4 w-20 ml-auto" />
                  <Skeleton className="h-8 w-16 ml-auto" />
                  <Skeleton className="h-3 w-24 ml-auto" />
                </div>
              </div>
            </div>
          ))
        ) : (
          <>
            <StatsCard
              title="Total Orders"
              value={stats.totalOrders}
              subtitle="All time"
              icon={ShoppingCart}
              variant="blue"
              trend={stats.weeklyGrowth !== 0 ? { value: stats.weeklyGrowth, isPositive: stats.weeklyGrowth > 0 } : undefined}
              link="/orders"
            />
            <StatsCard
              title="Total Revenue"
              value={`₦${stats.todaySales.toLocaleString()}`}
              subtitle="Today"
              icon={Wallet}
              variant="green"
              link="/reports"
            />
            <StatsCard
              title="Total Customers"
              value={stats.totalCustomers}
              subtitle="All time"
              icon={Users}
              variant="orange"
              link="/customers"
            />
            <StatsCard
              title="Pending Orders"
              value={stats.pendingOrders}
              subtitle="Awaiting"
              icon={Clock}
              variant="cyan"
              link="/orders"
            />
          </>
        )}
      </div>

      {/* Quick Actions - Full Width */}
      <QuickActions />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Left Column - Sales Chart */}
        <div className="lg:col-span-2">
          <SalesChart />
        </div>
        
        {/* Right Column - Activity Feed */}
        <div>
          <ActivityFeed />
        </div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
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
