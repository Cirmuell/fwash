import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, ArrowRight } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import heroVideo from '@/assets/hero-video.mp4';

export default function Landing() {
  const navigate = useNavigate();
  const [orderNumber, setOrderNumber] = useState('');

  const handleTrackOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (orderNumber.trim()) {
      navigate(`/track?order=${encodeURIComponent(orderNumber.trim())}`);
    } else {
      navigate('/track');
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Video Background */}
      <div className="absolute inset-0 z-0">
        <video
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src={heroVideo} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-br from-background/90 via-background/70 to-primary/30 dark:from-background/95 dark:via-background/80 dark:to-primary/20" />
      </div>

      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-[1]">
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-accent/30 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl" />
      </div>

      {/* Theme Toggle - Top Right */}
      <div className="absolute top-6 right-6 z-20">
        <ThemeToggle />
      </div>

      {/* Hero Content */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          {/* Main Heading */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight animate-slide-up">
            <span className="text-foreground">Fresh Clothes,</span>
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-primary to-accent-foreground">
              Zero Hassle
            </span>
          </h1>
          
          {/* Subtext */}
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto animate-fade-in" style={{ animationDelay: '0.2s' }}>
            Experience premium laundry care with real-time tracking. 
            Your clothes deserve the best treatment.
          </p>

          {/* Track Order Form */}
          <form 
            onSubmit={handleTrackOrder} 
            className="max-w-lg mx-auto animate-fade-in" 
            style={{ animationDelay: '0.4s' }}
          >
            <div className="relative flex items-center gap-2 p-2 bg-card/90 backdrop-blur-md rounded-2xl shadow-2xl border">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Enter your order number..."
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  className="pl-12 h-14 text-base border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
                />
              </div>
              <Button 
                type="submit" 
                size="lg" 
                className="h-12 px-6 rounded-xl gap-2 shadow-lg"
              >
                Track Order
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </form>

          {/* Stats */}
          <div className="flex flex-wrap items-center justify-center gap-8 pt-8 animate-fade-in" style={{ animationDelay: '0.6s' }}>
            <div className="text-center">
              <div className="text-3xl sm:text-4xl font-bold text-foreground">5,000+</div>
              <div className="text-sm text-muted-foreground">Orders Completed</div>
            </div>
            <div className="w-px h-12 bg-border hidden sm:block" />
            <div className="text-center">
              <div className="text-3xl sm:text-4xl font-bold text-foreground">4.9★</div>
              <div className="text-sm text-muted-foreground">Customer Rating</div>
            </div>
            <div className="w-px h-12 bg-border hidden sm:block" />
            <div className="text-center">
              <div className="text-3xl sm:text-4xl font-bold text-foreground">24hr</div>
              <div className="text-sm text-muted-foreground">Express Service</div>
            </div>
          </div>

          {/* Staff Login Link */}
          <div className="pt-8 animate-fade-in" style={{ animationDelay: '0.8s' }}>
            <Button 
              variant="ghost" 
              onClick={() => navigate('/auth')}
              className="text-muted-foreground hover:text-foreground"
            >
              Staff Login →
            </Button>
          </div>
        </div>

        {/* Bottom Fade */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
      </div>
    </div>
  );
}
