import { useState, useEffect, forwardRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, ArrowRight, Sparkles, Calculator } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { PricingCalculator } from '@/components/landing/PricingCalculator';
import heroVideo from '@/assets/hero-video.mp4';
import { cn } from '@/lib/utils';

const words = ['Fresh', 'Clean', 'Crisp', 'Pure'];

const Landing = forwardRef<HTMLDivElement>((_, ref) => {
  const navigate = useNavigate();
  const [orderNumber, setOrderNumber] = useState('');
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showCalculator, setShowCalculator] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentWordIndex((prev) => (prev + 1) % words.length);
        setIsAnimating(false);
      }, 500);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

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
          className="absolute inset-0 w-full h-full object-cover scale-105"
        >
          <source src={heroVideo} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-br from-background/95 via-background/80 to-primary/20 dark:from-background/98 dark:via-background/90 dark:to-primary/10" />
      </div>

      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-[1]">
        <div className="absolute top-20 left-10 w-2 h-2 bg-primary rounded-full animate-ping" />
        <div className="absolute top-40 right-20 w-3 h-3 bg-primary/60 rounded-full animate-ping" style={{ animationDelay: '0.5s' }} />
        <div className="absolute bottom-40 left-1/4 w-2 h-2 bg-primary/40 rounded-full animate-ping" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/3 right-1/4 w-2 h-2 bg-accent rounded-full animate-ping" style={{ animationDelay: '1.5s' }} />
        
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-primary/10 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute bottom-1/4 -right-32 w-[500px] h-[500px] bg-accent/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[150px]" />
      </div>

      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-[1]">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-primary/30 rounded-full"
            style={{
              left: `${20 + i * 15}%`,
              top: `${30 + (i % 3) * 20}%`,
              animation: `float ${4 + i}s ease-in-out infinite`,
              animationDelay: `${i * 0.5}s`,
            }}
          />
        ))}
      </div>

      {/* Theme Toggle - Top Right */}
      <div className="absolute top-6 right-6 z-20">
        <ThemeToggle />
      </div>

      {/* Sparkle icon - Top Left */}
      <div className="absolute top-6 left-6 z-20 flex items-center gap-2">
        <Sparkles className="h-6 w-6 text-primary animate-pulse" />
        <span className="font-bold text-lg text-foreground hidden sm:inline">FreshWash</span>
      </div>

      {/* Hero Content */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          {/* Animated Word Heading */}
          <div className="space-y-2">
            <h1 className="text-5xl sm:text-6xl lg:text-8xl font-bold leading-tight overflow-hidden">
              <span className="inline-block">
                <span 
                  className={cn(
                    "inline-block text-transparent bg-clip-text bg-gradient-to-r from-primary via-primary to-accent transition-all duration-500",
                    isAnimating ? "opacity-0 translate-y-8 blur-sm" : "opacity-100 translate-y-0 blur-0"
                  )}
                >
                  {words[currentWordIndex]}
                </span>
              </span>
              <span className="text-foreground"> Clothes,</span>
            </h1>
            <h1 className="text-5xl sm:text-6xl lg:text-8xl font-bold leading-tight animate-fade-in">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-foreground via-foreground to-muted-foreground">
                Zero Hassle
              </span>
            </h1>
          </div>
          
          {/* Animated Subtext */}
          <p className="text-lg sm:text-xl lg:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <span className="inline-block hover:text-foreground transition-colors duration-300">Experience</span>{' '}
            <span className="inline-block hover:text-primary transition-colors duration-300 font-medium">premium laundry care</span>{' '}
            <span className="inline-block hover:text-foreground transition-colors duration-300">with real-time tracking.</span>
          </p>

          {/* Track Order Form */}
          <form 
            onSubmit={handleTrackOrder} 
            className="max-w-xl mx-auto animate-fade-in group" 
            style={{ animationDelay: '0.5s' }}
          >
            <div className="relative flex items-center gap-2 p-2 sm:p-3 bg-card/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-2xl border border-border/50 transition-all duration-300 hover:shadow-primary/20 hover:border-primary/30 focus-within:shadow-primary/30 focus-within:border-primary/50">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground transition-colors group-focus-within:text-primary" />
                <Input
                  type="text"
                  placeholder="Enter your order number..."
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  className="pl-12 h-12 sm:h-14 text-base sm:text-lg border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground/60"
                />
              </div>
              <Button 
                type="submit" 
                size="lg" 
                className="h-10 sm:h-12 px-4 sm:px-8 rounded-xl sm:rounded-2xl gap-2 shadow-lg bg-gradient-to-r from-primary to-primary hover:from-primary/90 hover:to-primary/80 transition-all duration-300 hover:scale-105 hover:shadow-xl"
              >
                <span className="hidden sm:inline">Track Order</span>
                <span className="sm:hidden">Track</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground/60 mt-3 animate-fade-in" style={{ animationDelay: '0.7s' }}>
              Try: ORD-TEST001, ORD-TEST002, or ORD-TEST003
            </p>
          </form>

          {/* Animated Stats */}
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-12 pt-8 animate-fade-in" style={{ animationDelay: '0.7s' }}>
            {[
              { value: '5,000+', label: 'Orders Completed', delay: 0 },
              { value: '4.9★', label: 'Customer Rating', delay: 0.1 },
              { value: '24hr', label: 'Express Service', delay: 0.2 },
            ].map((stat, index) => (
              <div 
                key={stat.label}
                className="text-center group cursor-default"
              >
                <div 
                  className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground transition-all duration-300 group-hover:text-primary group-hover:scale-110"
                  style={{ animationDelay: `${0.8 + stat.delay}s` }}
                >
                  {stat.value}
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground mt-1 transition-colors group-hover:text-foreground">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-6 animate-fade-in" style={{ animationDelay: '1s' }}>
            <Button 
              variant="outline"
              onClick={() => setShowCalculator(true)}
              className="gap-2 border-primary/30 hover:border-primary hover:bg-primary/5 transition-all duration-300"
            >
              <Calculator className="h-4 w-4" />
              <span>Price Estimate</span>
            </Button>
            <Button 
              variant="ghost" 
              onClick={() => navigate('/auth')}
              className="text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-all duration-300 group"
            >
              <span>Staff Portal</span>
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </div>
        </div>

        {/* Bottom Gradient */}
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-background via-background/50 to-transparent" />
      </div>

      {/* Pricing Calculator Modal */}
      {showCalculator && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCalculator(false);
          }}
        >
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-auto animate-in zoom-in-95 duration-200">
            <Button
              variant="ghost"
              size="icon"
              className="absolute -top-2 -right-2 z-10 h-8 w-8 rounded-full bg-card shadow-lg"
              onClick={() => setShowCalculator(false)}
            >
              ×
            </Button>
            <PricingCalculator />
          </div>
        </div>
      )}

      {/* Add keyframes for float animation */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) translateX(0); opacity: 0.3; }
          25% { transform: translateY(-20px) translateX(10px); opacity: 0.6; }
          50% { transform: translateY(-10px) translateX(-5px); opacity: 0.4; }
          75% { transform: translateY(-30px) translateX(5px); opacity: 0.5; }
        }
      `}</style>
    </div>
  );
});

Landing.displayName = 'Landing';

export default Landing;
