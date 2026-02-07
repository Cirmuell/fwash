import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { toast } from "sonner";
import { 
  Store, 
  Bell, 
  Lock, 
  Palette, 
  Users, 
  CreditCard, 
  Globe, 
  MessageSquare,
  Mail,
  Phone,
  MapPin,
  Clock,
  Shield,
  Database,
  Settings2,
  Save,
  Download,
  Upload,
  Trash2,
  Plus,
  RefreshCw
} from "lucide-react";
import { customers, laundryOrders, laundryTypes } from "@/data/mockData";

export default function Settings() {
  const [activeTab, setActiveTab] = useState("shop");
  
  // Shop Settings
  const [shopSettings, setShopSettings] = useState({
    name: "FreshWash Laundry",
    email: "admin@freshwash.com",
    phone: "08012345678",
    address: "123 Victoria Island, Lagos, Nigeria",
    openTime: "08:00",
    closeTime: "20:00",
    currency: "NGN",
    taxRate: "7.5",
  });

  // Notification Settings
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    smsNotifications: true,
    orderCreated: true,
    orderReady: true,
    orderClaimed: true,
    marketingEmails: false,
    dailyReport: true,
  });

  // SMS Templates
  const [smsTemplates, setSmsTemplates] = useState({
    orderCreated: "Hello {customer}, your order #{orderId} has been received. Amount: ₦{amount}. Thank you for choosing FreshWash!",
    orderProcessing: "Hello {customer}, your laundry #{orderId} is now being processed. We'll notify you when it's ready!",
    orderReady: "Hello {customer}, your laundry #{orderId} is ready for pickup! Visit us at {address} before {closeTime}.",
    orderClaimed: "Thank you {customer} for picking up order #{orderId}. See you again soon!",
  });

  const handleSave = (section: string) => {
    toast.success(`${section} settings saved successfully!`);
  };

  const handleExportData = () => {
    const data = {
      customers,
      orders: laundryOrders,
      services: laundryTypes,
      settings: shopSettings,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'freshwash-backup.json';
    a.click();
    toast.success("Data exported successfully!");
  };

  const stats = {
    totalCustomers: customers.length,
    totalOrders: laundryOrders.length,
    totalServices: laundryTypes.length,
    totalRevenue: laundryOrders.reduce((sum, o) => sum + o.amount, 0),
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your shop settings and configurations</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExportData}>
            <Download className="h-4 w-4 mr-2" />
            Export Data
          </Button>
          <Button className="gradient-primary">
            <Save className="h-4 w-4 mr-2" />
            Save All
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="shadow-card border-border/50">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="p-2.5 sm:p-3 rounded-xl shrink-0 bg-stats-blue">
                <Users className="h-5 w-5 sm:h-6 sm:w-6 text-white" strokeWidth={1.75} />
              </div>
              <div className="flex-1 min-w-0 text-right">
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Customers</p>
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground mt-1">{stats.totalCustomers}</h3>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border/50">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="p-2.5 sm:p-3 rounded-xl shrink-0 bg-stats-cyan">
                <Database className="h-5 w-5 sm:h-6 sm:w-6 text-white" strokeWidth={1.75} />
              </div>
              <div className="flex-1 min-w-0 text-right">
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Orders</p>
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground mt-1">{stats.totalOrders}</h3>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border/50">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="p-2.5 sm:p-3 rounded-xl shrink-0 bg-stats-green">
                <Settings2 className="h-5 w-5 sm:h-6 sm:w-6 text-white" strokeWidth={1.75} />
              </div>
              <div className="flex-1 min-w-0 text-right">
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Services</p>
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground mt-1">{stats.totalServices}</h3>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-card border-border/50">
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="p-2.5 sm:p-3 rounded-xl shrink-0 bg-stats-orange">
                <CreditCard className="h-5 w-5 sm:h-6 sm:w-6 text-white" strokeWidth={1.75} />
              </div>
              <div className="flex-1 min-w-0 text-right">
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Revenue</p>
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground mt-1">₦{(stats.totalRevenue / 1000).toFixed(0)}k</h3>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Settings Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="h-auto flex flex-wrap gap-1 p-1 sm:grid sm:grid-cols-5">
          <TabsTrigger value="shop" className="gap-1.5 px-3 py-2 text-xs sm:text-sm">
            <Store className="h-4 w-4" />
            <span>Shop</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-1.5 px-3 py-2 text-xs sm:text-sm">
            <Bell className="h-4 w-4" />
            <span className="hidden xs:inline">Alerts</span>
            <span className="xs:hidden">🔔</span>
          </TabsTrigger>
          <TabsTrigger value="sms" className="gap-1.5 px-3 py-2 text-xs sm:text-sm">
            <MessageSquare className="h-4 w-4" />
            <span>SMS</span>
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-1.5 px-3 py-2 text-xs sm:text-sm">
            <Shield className="h-4 w-4" />
            <span className="hidden xs:inline">Security</span>
            <span className="xs:hidden">🔒</span>
          </TabsTrigger>
          <TabsTrigger value="data" className="gap-1.5 px-3 py-2 text-xs sm:text-sm">
            <Database className="h-4 w-4" />
            <span>Data</span>
          </TabsTrigger>
        </TabsList>

        {/* Shop Settings */}
        <TabsContent value="shop">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="shadow-card border-border/50">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Store className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Shop Information</CardTitle>
                    <CardDescription>Basic details about your laundry shop</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="shopName">Shop Name</Label>
                  <Input 
                    id="shopName" 
                    value={shopSettings.name} 
                    onChange={(e) => setShopSettings({...shopSettings, name: e.target.value})} 
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="email">Contact Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="email" 
                      type="email"
                      className="pl-10"
                      value={shopSettings.email} 
                      onChange={(e) => setShopSettings({...shopSettings, email: e.target.value})} 
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="phone">Contact Phone</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="phone" 
                      className="pl-10"
                      value={shopSettings.phone} 
                      onChange={(e) => setShopSettings({...shopSettings, phone: e.target.value})} 
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="address">Address</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Textarea 
                      id="address" 
                      className="pl-10 min-h-[80px]"
                      value={shopSettings.address} 
                      onChange={(e) => setShopSettings({...shopSettings, address: e.target.value})} 
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-card border-border/50">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-info/10 flex items-center justify-center">
                    <Clock className="h-5 w-5 text-info" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Business Hours & Settings</CardTitle>
                    <CardDescription>Operating hours and preferences</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="openTime">Opening Time</Label>
                    <Input 
                      id="openTime" 
                      type="time"
                      value={shopSettings.openTime} 
                      onChange={(e) => setShopSettings({...shopSettings, openTime: e.target.value})} 
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="closeTime">Closing Time</Label>
                    <Input 
                      id="closeTime" 
                      type="time"
                      value={shopSettings.closeTime} 
                      onChange={(e) => setShopSettings({...shopSettings, closeTime: e.target.value})} 
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="currency">Currency</Label>
                  <Select 
                    value={shopSettings.currency} 
                    onValueChange={(v) => setShopSettings({...shopSettings, currency: v})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NGN">Nigerian Naira (₦)</SelectItem>
                      <SelectItem value="USD">US Dollar ($)</SelectItem>
                      <SelectItem value="GBP">British Pound (£)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="taxRate">Tax Rate (%)</Label>
                  <Input 
                    id="taxRate" 
                    type="number"
                    step="0.1"
                    value={shopSettings.taxRate} 
                    onChange={(e) => setShopSettings({...shopSettings, taxRate: e.target.value})} 
                  />
                </div>
                <Button onClick={() => handleSave('Shop')} className="w-full gradient-primary">
                  <Save className="h-4 w-4 mr-2" />
                  Save Shop Settings
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Notifications Settings */}
        <TabsContent value="notifications">
          <Card className="shadow-card border-border/50">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-info/10 flex items-center justify-center">
                  <Bell className="h-5 w-5 text-info" />
                </div>
                <div>
                  <CardTitle className="text-lg">Notification Preferences</CardTitle>
                  <CardDescription>Configure how you receive alerts</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h4 className="font-medium text-foreground">Channels</h4>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">Email Notifications</p>
                    <p className="text-sm text-muted-foreground">Receive order updates via email</p>
                  </div>
                  <Switch 
                    checked={notifications.emailNotifications} 
                    onCheckedChange={(v) => setNotifications({...notifications, emailNotifications: v})} 
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">SMS Notifications</p>
                    <p className="text-sm text-muted-foreground">Send SMS alerts to customers</p>
                  </div>
                  <Switch 
                    checked={notifications.smsNotifications} 
                    onCheckedChange={(v) => setNotifications({...notifications, smsNotifications: v})} 
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-medium text-foreground">Events</h4>
                <div className="grid gap-3">
                  {[
                    { key: 'orderCreated', label: 'Order Created', desc: 'When a new order is placed' },
                    { key: 'orderReady', label: 'Order Ready', desc: 'When laundry is ready for pickup' },
                    { key: 'orderClaimed', label: 'Order Claimed', desc: 'When customer picks up laundry' },
                    { key: 'dailyReport', label: 'Daily Report', desc: 'End of day sales summary' },
                  ].map((item) => (
                    <div key={item.key} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                      <div>
                        <p className="font-medium text-foreground">{item.label}</p>
                        <p className="text-xs text-muted-foreground">{item.desc}</p>
                      </div>
                      <Switch 
                        checked={notifications[item.key as keyof typeof notifications] as boolean} 
                        onCheckedChange={(v) => setNotifications({...notifications, [item.key]: v})} 
                      />
                    </div>
                  ))}
                </div>
              </div>

              <Button onClick={() => handleSave('Notification')} className="w-full gradient-primary">
                <Save className="h-4 w-4 mr-2" />
                Save Notification Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SMS Templates */}
        <TabsContent value="sms">
          <Card className="shadow-card border-border/50">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-success/10 flex items-center justify-center">
                  <MessageSquare className="h-5 w-5 text-success" />
                </div>
                <div>
                  <CardTitle className="text-lg">SMS Templates</CardTitle>
                  <CardDescription>Customize messages sent to customers</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-muted/30 rounded-lg p-4">
                <p className="text-sm text-muted-foreground mb-2">Available variables:</p>
                <div className="flex flex-wrap gap-2">
                  {['{customer}', '{orderId}', '{amount}', '{address}', '{phone}', '{closeTime}'].map((v) => (
                    <Badge key={v} variant="secondary">{v}</Badge>
                  ))}
                </div>
              </div>

              {Object.entries(smsTemplates).map(([key, value]) => (
                <div key={key} className="grid gap-2">
                  <Label className="capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</Label>
                  <Textarea 
                    value={value}
                    onChange={(e) => setSmsTemplates({...smsTemplates, [key]: e.target.value})}
                    className="min-h-[80px]"
                  />
                </div>
              ))}

              <Button onClick={() => handleSave('SMS Templates')} className="w-full gradient-primary">
                <Save className="h-4 w-4 mr-2" />
                Save SMS Templates
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security">
          <Card className="shadow-card border-border/50">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-warning/10 flex items-center justify-center">
                  <Shield className="h-5 w-5 text-warning" />
                </div>
                <div>
                  <CardTitle className="text-lg">Security Settings</CardTitle>
                  <CardDescription>Manage your account security</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h4 className="font-medium text-foreground">Change Password</h4>
                <div className="grid gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="currentPassword">Current Password</Label>
                    <Input id="currentPassword" type="password" placeholder="••••••••" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="newPassword">New Password</Label>
                    <Input id="newPassword" type="password" placeholder="••••••••" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="confirmPassword">Confirm New Password</Label>
                    <Input id="confirmPassword" type="password" placeholder="••••••••" />
                  </div>
                </div>
                <Button variant="outline" onClick={() => toast.success("Password changed successfully!")}>
                  <Lock className="h-4 w-4 mr-2" />
                  Change Password
                </Button>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-medium text-foreground">Two-Factor Authentication</h4>
                <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                  <div>
                    <p className="font-medium">Enable 2FA</p>
                    <p className="text-sm text-muted-foreground">Add an extra layer of security</p>
                  </div>
                  <Badge variant="outline">Coming Soon</Badge>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h4 className="font-medium text-foreground">Active Sessions</h4>
                <div className="p-4 bg-muted/30 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-2 w-2 rounded-full bg-success" />
                      <div>
                        <p className="font-medium">Current Session</p>
                        <p className="text-xs text-muted-foreground">Lagos, Nigeria • Chrome</p>
                      </div>
                    </div>
                    <Badge variant="secondary">Active</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Data Management */}
        <TabsContent value="data">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="shadow-card border-border/50">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-info/10 flex items-center justify-center">
                    <Database className="h-5 w-5 text-info" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Data Backup</CardTitle>
                    <CardDescription>Export and import your data</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-muted/30 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-4">
                    Export all your data including customers, orders, and settings as a JSON file.
                  </p>
                  <Button onClick={handleExportData} className="w-full">
                    <Download className="h-4 w-4 mr-2" />
                    Export All Data
                  </Button>
                </div>
                <Separator />
                <div className="p-4 bg-muted/30 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-4">
                    Import data from a previous backup. This will merge with existing data.
                  </p>
                  <Button variant="outline" className="w-full">
                    <Upload className="h-4 w-4 mr-2" />
                    Import Data
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-card border-border/50">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-destructive/10 flex items-center justify-center">
                    <Trash2 className="h-5 w-5 text-destructive" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">Danger Zone</CardTitle>
                    <CardDescription>Irreversible actions</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 border border-destructive/20 rounded-lg">
                  <h4 className="font-medium text-destructive">Clear All Orders</h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    Permanently delete all order history. This cannot be undone.
                  </p>
                  <Button variant="destructive" size="sm">
                    Clear Orders
                  </Button>
                </div>
                <div className="p-4 border border-destructive/20 rounded-lg">
                  <h4 className="font-medium text-destructive">Reset Application</h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    Reset all data and settings to default. This cannot be undone.
                  </p>
                  <Button variant="destructive" size="sm">
                    Reset Everything
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
