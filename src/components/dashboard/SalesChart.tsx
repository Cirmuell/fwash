import { useDashboardStats } from "@/hooks/useDashboardStats";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp } from "lucide-react";

export function SalesChart() {
  const { weeklySales, isLoading } = useDashboardStats();

  if (isLoading) {
    return (
      <div className="bg-card rounded-xl shadow-card border border-border/50 p-4 sm:p-5 animate-slide-up">
        <div className="mb-6">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-48 mt-1" />
        </div>
        <Skeleton className="h-[200px] sm:h-[240px] w-full" />
      </div>
    );
  }

  const hasData = weeklySales.some(d => d.sales > 0);

  return (
    <div className="bg-card rounded-xl shadow-card border border-border/50 p-4 sm:p-5 animate-slide-up">
      <div className="mb-4 sm:mb-6">
        <h3 className="font-semibold text-foreground">Weekly Revenue</h3>
        <p className="text-sm text-muted-foreground mt-0.5">Sales performance this week</p>
      </div>
      <div className="h-[200px] sm:h-[240px]">
        {!hasData ? (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <TrendingUp className="h-12 w-12 text-muted-foreground/30 mb-3" />
            <p className="text-muted-foreground text-sm">No sales data yet</p>
            <p className="text-muted-foreground/60 text-xs mt-1">Sales will appear here</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklySales} barCategoryGap="20%">
              <XAxis 
                dataKey="day" 
                axisLine={false} 
                tickLine={false}
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false}
                tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                tickFormatter={(value) => value >= 1000 ? `₦${value / 1000}k` : `₦${value}`}
                width={50}
              />
              <Tooltip 
                cursor={{ fill: 'hsl(var(--muted))', radius: 8 }}
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  boxShadow: 'var(--shadow-lg)',
                }}
                labelStyle={{ color: 'hsl(var(--foreground))', fontWeight: 600 }}
                formatter={(value: number) => [`₦${value.toLocaleString()}`, 'Sales']}
              />
              <Bar 
                dataKey="sales" 
                fill="hsl(var(--primary))" 
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
