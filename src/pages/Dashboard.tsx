import { StatsCard } from "@/components/dashboard/StatsCard";
import { RecentOrders } from "@/components/dashboard/RecentOrders";
import { SalesChart } from "@/components/dashboard/SalesChart";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";
import { TopServices } from "@/components/dashboard/TopServices";
import { useDashboardStats } from "@/hooks/useDashboardStats";
import { ShoppingBag, Clock, CheckCircle2, Wallet, TrendingUp, Users, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { stats, isLoading } = useDashboardStats();

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5 sm:mt-1">Welcome back! Here's what's happening today.</p>
        </div>
        <div className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground bg-muted/50 px-3 py-1.5 rounded-lg w-fit">
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <TrendingUp className={`h-4 w-4 ${stats.weeklyGrowth >= 0 ? 'text-success' : 'text-destructive'}`} />
              <span>
                Business is {stats.weeklyGrowth >= 0 ? 'up' : 'down'}{' '}
                <span className={`font-medium ${stats.weeklyGrowth >= 0 ? 'text-success' : 'text-destructive'}`}>
                  {Math.abs(stats.weeklyGrowth)}%
                </span>{' '}
                this week
              </span>
            </>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {isLoading ? (
          [...Array(4)].map((_, i) => (
            <div key={i} className="bg-card rounded-xl p-4 sm:p-5 shadow-card border border-border/50">
              <div className="flex items-start justify-between">
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-7 w-16" />
                  <Skeleton className="h-3 w-24" />
                </div>
                <Skeleton className="h-10 w-10 rounded-xl" />
              </div>
            </div>
          ))
        ) : (
          <>
            <StatsCard
              title="Total Orders"
              value={stats.totalOrders}
              subtitle="All time"
              icon={ShoppingBag}
              variant="primary"
              trend={stats.weeklyGrowth !== 0 ? { value: stats.weeklyGrowth, isPositive: stats.weeklyGrowth > 0 } : undefined}
              link="/orders"
            />
            <StatsCard
              title="Pending"
              value={stats.pendingOrders}
              subtitle="Awaiting processing"
              icon={Clock}
              variant="warning"
              link="/orders"
            />
            <StatsCard
              title="Ready"
              value={stats.readyOrders}
              subtitle="For pickup"
              icon={CheckCircle2}
              variant="success"
              link="/orders"
            />
            <StatsCard
              title="Today's Sales"
              value={`₦${stats.todaySales.toLocaleString()}`}
              subtitle={`${stats.totalCustomers} customers`}
              icon={Wallet}
              variant="primary"
              link="/reports"
            />
          </>
        )}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Left Column - Sales Chart */}
        <div className="lg:col-span-2">
          <SalesChart />
        </div>
        
        {/* Right Column - Quick Actions */}
        <div className="space-y-4 sm:space-y-6">
          <QuickActions />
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
