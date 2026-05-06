import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '@/hooks/useNotifications';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import {
  Bell,
  BellOff,
  Package,
  UserPlus,
  CheckCircle2,
  MessageSquare,
  Check,
  Loader2,
} from 'lucide-react';

const typeConfig = {
  order: { icon: Package, color: 'text-primary', bg: 'bg-primary/10' },
  sms: { icon: MessageSquare, color: 'text-info', bg: 'bg-info/10' },
  status: { icon: CheckCircle2, color: 'text-success', bg: 'bg-success/10' },
  customer: { icon: UserPlus, color: 'text-primary', bg: 'bg-primary/10' },
  default: { icon: Bell, color: 'text-muted-foreground', bg: 'bg-muted' },
};

export function NotificationDropdown() {
  const {
    notifications,
    unreadCount,
    isLoading,
    isRealtimeReady,
    filter,
    setFilter,
    markAsRead,
    markAllAsRead,
  } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const handleNotificationClick = (notification: typeof notifications[number]) => {
    if (notification.status === 'sent') {
      markAsRead(notification.id);
    }
    if (notification.type === 'order') {
      setIsOpen(false);
      const target = notification.order_id
        ? `/pending-orders?pending=${notification.order_id}`
        : '/pending-orders';
      navigate(target);
    }
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return date.toLocaleDateString();
  };

  const getConfig = (type: string) => {
    return typeConfig[type as keyof typeof typeConfig] || typeConfig.default;
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 h-5 w-5 rounded-full bg-destructive text-destructive-foreground text-xs font-medium flex items-center justify-center animate-pulse">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-80 sm:w-96 p-0"
        align="end"
        sideOffset={8}
      >
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="min-w-0">
            <h4 className="font-semibold text-foreground flex items-center gap-2">
              Notifications
              {!isRealtimeReady && (
                <Loader2
                  className="h-3 w-3 animate-spin text-muted-foreground"
                  aria-label="Connecting to live updates"
                />
              )}
            </h4>
            <p className="text-xs text-muted-foreground">
              {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!'}
            </p>
          </div>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="text-xs h-8"
              onClick={markAllAsRead}
            >
              <Check className="h-3 w-3 mr-1" />
              Mark all read
            </Button>
          )}
        </div>

        <div className="flex items-center gap-1 p-2 border-b border-border">
          <Button
            variant={filter === 'all' ? 'secondary' : 'ghost'}
            size="sm"
            className="text-xs h-7"
            onClick={() => setFilter('all')}
          >
            All
          </Button>
          <Button
            variant={filter === 'unread' ? 'secondary' : 'ghost'}
            size="sm"
            className="text-xs h-7"
            onClick={() => setFilter('unread')}
          >
            Unread
            {unreadCount > 0 && (
              <span className="ml-1.5 inline-flex items-center justify-center h-4 min-w-4 px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-medium">
                {unreadCount}
              </span>
            )}
          </Button>
        </div>

        <ScrollArea className="h-[320px]">
          {isLoading ? (
            <div className="divide-y divide-border" aria-busy="true">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="flex items-start gap-3 p-4">
                  <Skeleton className="h-8 w-8 rounded-lg shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3 w-4/5" />
                    <Skeleton className="h-3 w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-4">
              {filter === 'unread' ? (
                <>
                  <BellOff className="h-10 w-10 text-muted-foreground/50 mb-3" />
                  <p className="text-sm text-muted-foreground text-center">
                    No unread notifications
                  </p>
                  <Button
                    variant="link"
                    size="sm"
                    className="mt-2 h-auto p-0 text-xs"
                    onClick={() => setFilter('all')}
                  >
                    Show all
                  </Button>
                </>
              ) : (
                <>
                  <Bell className="h-10 w-10 text-muted-foreground/50 mb-3" />
                  <p className="text-sm text-muted-foreground text-center">
                    No notifications yet
                  </p>
                  <p className="text-xs text-muted-foreground/70 text-center mt-1">
                    {isRealtimeReady
                      ? "We'll notify you when something happens"
                      : 'Connecting to live updates…'}
                  </p>
                </>
              )}
            </div>
          ) : (
            <div className="divide-y divide-border">
              {notifications.map((notification) => {
                const config = getConfig(notification.type);
                const Icon = config.icon;
                const isUnread = notification.status === 'sent';

                return (
                  <button
                    key={notification.id}
                    className={cn(
                      'w-full flex items-start gap-3 p-4 text-left transition-colors hover:bg-muted/50',
                      isUnread && 'bg-primary/5'
                    )}
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <div className={cn('p-2 rounded-lg shrink-0', config.bg)}>
                      <Icon className={cn('h-4 w-4', config.color)} />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <p
                        className={cn(
                          'text-sm leading-tight',
                          isUnread ? 'text-foreground font-medium' : 'text-muted-foreground'
                        )}
                      >
                        {notification.message}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatTime(notification.created_at)}
                      </p>
                    </div>
                    {isUnread && (
                      <div className="w-2 h-2 rounded-full bg-primary shrink-0 mt-2" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
