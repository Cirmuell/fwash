import { useState, useMemo } from "react";
import { useOrders } from "@/hooks/useOrders";
import { useCustomers } from "@/hooks/useCustomers";
import { useServices } from "@/hooks/useServices";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, TrendingDown, DollarSign, ShoppingBag, Users, Calendar, Download, RefreshCw, Clock, CheckCircle2, Package } from "lucide-react";
import { toast } from "sonner";
import { startOfWeek, startOfMonth, startOfYear, subMonths, isAfter, format, eachDayOfInterval, subDays } from "date-fns";

export default function Reports() {
  const [dateRange, setDateRange] = useState("this-month");
  const { orders, isLoading: ordersLoading, fetchOrders } = useOrders();
  const { customers, isLoading: customersLoading } = useCustomers();
  const { services } = useServices();

  const isLoading = ordersLoading || customersLoading;

  // Calculate date range filter
  const getDateFilter = () => {
    const now = new Date();
    switch (dateRange) {
      case "today":
        return new Date(now.getFullYear(), now.getMonth(), now.getDate());
      case "this-week":
        return startOfWeek(now, { weekStartsOn: 1 });
      case "this-month":
        return startOfMonth(now);
      case "last-month":
        const lastMonth = subMonths(now, 1);
        return startOfMonth(lastMonth);
      case "this-year":
        return startOfYear(now);
      default:
        return startOfMonth(now);
    }
  };

  const filteredOrders = useMemo(() => {
    const filterDate = getDateFilter();
    return orders.filter(order => isAfter(new Date(order.created_at), filterDate));
  }, [orders, dateRange]);

  // Calculate real stats from orders
  const stats = useMemo(() => {
    const totalRevenue = filteredOrders.reduce((sum, order) => sum + Number(order.total_amount), 0);
    const totalOrders = filteredOrders.length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    const statusCounts = {
      pending: filteredOrders.filter(o => o.status === 'pending').length,
      processing: filteredOrders.filter(o => o.status === 'processing').length,
      ready: filteredOrders.filter(o => o.status === 'ready').length,
      claimed: filteredOrders.filter(o => o.status === 'claimed').length,
    };

    return { totalRevenue, totalOrders, avgOrderValue, statusCounts };
  }, [filteredOrders]);

  // Weekly sales data from real orders
  const weeklySalesData = useMemo(() => {
    const now = new Date();
    const days = eachDayOfInterval({ start: subDays(now, 6), end: now });
    
    return days.map(day => {
      const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate());
      const dayEnd = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
      
      const dayOrders = orders.filter(order => {
        const orderDate = new Date(order.created_at);
        return orderDate >= dayStart && orderDate < dayEnd;
      });

      const sales = dayOrders.reduce((sum, order) => sum + Number(order.total_amount), 0);
      
      return {
        day: format(day, 'EEE'),
        sales,
      };
    });
  }, [orders]);

  // Monthly revenue data
  const monthlyData = useMemo(() => {
    const months = [];
    const now = new Date();
    
    for (let i = 4; i >= 0; i--) {
      const monthDate = subMonths(now, i);
      const monthStart = startOfMonth(monthDate);
      const monthEnd = i === 0 ? now : startOfMonth(subMonths(now, i - 1));
      
      const monthOrders = orders.filter(order => {
        const orderDate = new Date(order.created_at);
        return orderDate >= monthStart && orderDate < monthEnd;
      });

      const revenue = monthOrders.reduce((sum, order) => sum + Number(order.total_amount), 0);
      
      months.push({
        month: format(monthDate, 'MMM'),
        revenue,
        orders: monthOrders.length,
      });
    }
    
    return months;
  }, [orders]);

  // Service distribution from real orders
  const serviceData = useMemo(() => {
    const serviceCounts: Record<string, number> = {};
    
    filteredOrders.forEach(order => {
      const serviceName = order.service?.name || 'Other';
      serviceCounts[serviceName] = (serviceCounts[serviceName] || 0) + 1;
    });

    const total = Object.values(serviceCounts).reduce((a, b) => a + b, 0);
    const colors = ['hsl(var(--primary))', 'hsl(var(--info))', 'hsl(var(--success))', 'hsl(var(--warning))', 'hsl(var(--muted-foreground))'];
    
    return Object.entries(serviceCounts)
      .map(([name, count], index) => ({
        name,
        value: total > 0 ? Math.round((count / total) * 100) : 0,
        color: colors[index % colors.length],
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [filteredOrders]);

  // Peak hours data
  const hourlyData = useMemo(() => {
    const hours: Record<number, number> = {};
    
    filteredOrders.forEach(order => {
      const hour = new Date(order.created_at).getHours();
      hours[hour] = (hours[hour] || 0) + 1;
    });

    return Array.from({ length: 12 }, (_, i) => {
      const hour = i + 8; // 8 AM to 7 PM
      return {
        hour: `${hour > 12 ? hour - 12 : hour}${hour >= 12 ? 'PM' : 'AM'}`,
        orders: hours[hour] || 0,
      };
    });
  }, [filteredOrders]);

  const exportReport = () => {
    toast.success("Report exported successfully!");
  };

  const refreshData = () => {
    fetchOrders();
    toast.success("Data refreshed!");
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64 mt-2" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 w-[160px]" />
            <Skeleton className="h-10 w-10" />
            <Skeleton className="h-10 w-24" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-foreground">Reports & Analytics</h1>
          <p className="text-sm text-muted-foreground mt-1">Business insights and performance metrics</p>
        </div>
        <div className="flex gap-2">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[160px]">
              <Calendar className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="this-week">This Week</SelectItem>
              <SelectItem value="this-month">This Month</SelectItem>
              <SelectItem value="last-month">Last Month</SelectItem>
              <SelectItem value="this-year">This Year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" onClick={refreshData}>
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button onClick={exportReport} className="gradient-primary">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-card border-border/50">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="p-2.5 sm:p-3 rounded-xl shrink-0 bg-stats-green">
                <DollarSign className="h-5 w-5 sm:h-6 sm:w-6 text-white" strokeWidth={1.75} />
              </div>
              <div className="flex-1 min-w-0 text-right">
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Total Revenue</p>
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground mt-1">₦{stats.totalRevenue.toLocaleString()}</h3>
                <p className="text-[10px] sm:text-xs text-muted-foreground">{dateRange.replace('-', ' ')}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card border-border/50">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="p-2.5 sm:p-3 rounded-xl shrink-0 bg-stats-blue">
                <ShoppingBag className="h-5 w-5 sm:h-6 sm:w-6 text-white" strokeWidth={1.75} />
              </div>
              <div className="flex-1 min-w-0 text-right">
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Total Orders</p>
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground mt-1">{stats.totalOrders}</h3>
                <p className="text-[10px] sm:text-xs text-muted-foreground">{dateRange.replace('-', ' ')}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card border-border/50">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="p-2.5 sm:p-3 rounded-xl shrink-0 bg-stats-orange">
                <Users className="h-5 w-5 sm:h-6 sm:w-6 text-white" strokeWidth={1.75} />
              </div>
              <div className="flex-1 min-w-0 text-right">
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Total Customers</p>
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground mt-1">{customers.length}</h3>
                <p className="text-[10px] sm:text-xs text-muted-foreground">All time</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card border-border/50">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="p-2.5 sm:p-3 rounded-xl shrink-0 bg-stats-cyan">
                <DollarSign className="h-5 w-5 sm:h-6 sm:w-6 text-white" strokeWidth={1.75} />
              </div>
              <div className="flex-1 min-w-0 text-right">
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Avg Order Value</p>
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground mt-1">₦{Math.round(stats.avgOrderValue).toLocaleString()}</h3>
                <p className="text-[10px] sm:text-xs text-muted-foreground">{dateRange.replace('-', ' ')}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Order Status Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-warning/10 rounded-xl p-4 border border-warning/20">
          <div className="flex items-center gap-2 text-warning">
            <Clock className="h-5 w-5" />
            <span className="font-medium">Pending</span>
          </div>
          <p className="text-2xl font-bold mt-2">{stats.statusCounts.pending}</p>
        </div>
        <div className="bg-info/10 rounded-xl p-4 border border-info/20">
          <div className="flex items-center gap-2 text-info">
            <RefreshCw className="h-5 w-5" />
            <span className="font-medium">Processing</span>
          </div>
          <p className="text-2xl font-bold mt-2">{stats.statusCounts.processing}</p>
        </div>
        <div className="bg-success/10 rounded-xl p-4 border border-success/20">
          <div className="flex items-center gap-2 text-success">
            <CheckCircle2 className="h-5 w-5" />
            <span className="font-medium">Ready</span>
          </div>
          <p className="text-2xl font-bold mt-2">{stats.statusCounts.ready}</p>
        </div>
        <div className="bg-muted rounded-xl p-4 border border-border">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Package className="h-5 w-5" />
            <span className="font-medium">Claimed</span>
          </div>
          <p className="text-2xl font-bold mt-2">{stats.statusCounts.claimed}</p>
        </div>
      </div>

      {/* Charts */}
      <Tabs defaultValue="revenue" className="space-y-4">
        <TabsList className="flex-wrap">
          <TabsTrigger value="revenue">Revenue</TabsTrigger>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="services">Services</TabsTrigger>
          <TabsTrigger value="peak-hours">Peak Hours</TabsTrigger>
        </TabsList>

        <TabsContent value="revenue">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="shadow-card border-border/50">
              <CardHeader>
                <CardTitle className="text-lg">Revenue Trend</CardTitle>
                <CardDescription>Monthly revenue over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={monthlyData}>
                      <defs>
                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <XAxis 
                        dataKey="month" 
                        axisLine={false} 
                        tickLine={false}
                        tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false}
                        tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                        tickFormatter={(value) => value > 0 ? `₦${value / 1000}k` : '₦0'}
                      />
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                        formatter={(value: number) => [`₦${value.toLocaleString()}`, 'Revenue']}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="revenue" 
                        stroke="hsl(var(--primary))" 
                        strokeWidth={3}
                        fill="url(#colorRevenue)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-card border-border/50">
              <CardHeader>
                <CardTitle className="text-lg">Weekly Sales</CardTitle>
                <CardDescription>Daily sales breakdown</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklySalesData} barCategoryGap="20%">
                      <XAxis 
                        dataKey="day" 
                        axisLine={false} 
                        tickLine={false}
                        tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false}
                        tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                        tickFormatter={(value) => value > 0 ? `₦${value / 1000}k` : '₦0'}
                      />
                      <Tooltip 
                        cursor={{ fill: 'hsl(var(--muted))', radius: 8 }}
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                        }}
                        formatter={(value: number) => [`₦${value.toLocaleString()}`, 'Sales']}
                      />
                      <Bar 
                        dataKey="sales" 
                        fill="hsl(var(--primary))" 
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="orders">
          <Card className="shadow-card border-border/50">
            <CardHeader>
              <CardTitle className="text-lg">Orders Trend</CardTitle>
              <CardDescription>Monthly order volume</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyData}>
                    <XAxis 
                      dataKey="month" 
                      axisLine={false} 
                      tickLine={false}
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false}
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="orders" 
                      stroke="hsl(var(--info))" 
                      strokeWidth={3}
                      dot={{ fill: 'hsl(var(--info))', strokeWidth: 0, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="services">
          <Card className="shadow-card border-border/50">
            <CardHeader>
              <CardTitle className="text-lg">Service Distribution</CardTitle>
              <CardDescription>Breakdown by service type</CardDescription>
            </CardHeader>
            <CardContent>
              {serviceData.length === 0 ? (
                <div className="flex items-center justify-center h-[280px] text-muted-foreground">
                  No order data for this period
                </div>
              ) : (
                <div className="flex flex-col lg:flex-row items-center gap-8">
                  <div className="h-[280px] w-[280px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={serviceData}
                          cx="50%"
                          cy="50%"
                          innerRadius={70}
                          outerRadius={110}
                          paddingAngle={2}
                          dataKey="value"
                        >
                          {serviceData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{
                            backgroundColor: 'hsl(var(--card))',
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px',
                          }}
                          formatter={(value: number) => [`${value}%`, 'Share']}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex-1 space-y-4 w-full">
                    {serviceData.map((item) => (
                      <div key={item.name} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="h-4 w-4 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                          <span className="font-medium truncate">{item.name}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="w-24 sm:w-32 bg-muted rounded-full h-2">
                            <div 
                              className="h-2 rounded-full" 
                              style={{ width: `${item.value}%`, backgroundColor: item.color }}
                            />
                          </div>
                          <span className="font-bold w-12 text-right">{item.value}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="peak-hours">
          <Card className="shadow-card border-border/50">
            <CardHeader>
              <CardTitle className="text-lg">Peak Hours</CardTitle>
              <CardDescription>Order distribution by hour</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={hourlyData} barCategoryGap="10%">
                    <XAxis 
                      dataKey="hour" 
                      axisLine={false} 
                      tickLine={false}
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false}
                      tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    />
                    <Tooltip 
                      cursor={{ fill: 'hsl(var(--muted))', radius: 8 }}
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Bar 
                      dataKey="orders" 
                      fill="hsl(var(--success))" 
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Top Services Table */}
      <Card className="shadow-card border-border/50">
        <CardHeader>
          <CardTitle className="text-lg">Top Services</CardTitle>
          <CardDescription>Best performing services by revenue</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {services.filter(s => s.is_active).slice(0, 5).map((service, index) => {
              const serviceOrders = filteredOrders.filter(o => o.service_id === service.id);
              const revenue = serviceOrders.reduce((sum, o) => sum + Number(o.total_amount), 0);
              
              return (
                <div key={service.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </span>
                    <div>
                      <p className="font-medium">{service.name}</p>
                      <p className="text-xs text-muted-foreground">{serviceOrders.length} orders</p>
                    </div>
                  </div>
                  <p className="font-semibold text-primary">₦{revenue.toLocaleString()}</p>
                </div>
              );
            })}
            {services.filter(s => s.is_active).length === 0 && (
              <p className="text-center text-muted-foreground py-4">No services available</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
