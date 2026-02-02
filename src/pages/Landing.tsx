import { useState, useEffect, forwardRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ThemeToggle } from '@/components/ThemeToggle';
import { PricingCalculator } from '@/components/landing/PricingCalculator';
import heroVideo from '@/assets/hero-video.mp4';
import { cn } from '@/lib/utils';

// Modern icon components
const SparkleIcon = () => (
  <svg className="h-6 w-6 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 3v1m0 16v1m-9-9h1m16 0h1m-2.636-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707" strokeLinecap="round"/>
    <circle cx="12" cy="12" r="4" fill="currentColor" opacity="0.3"/>
  </svg>
);

const SearchIcon = () => (
  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <circle cx="11" cy="11" r="7"/>
    <path d="M21 21l-4.35-4.35" strokeLinecap="round"/>
  </svg>
);

const ArrowIcon = () => (
  <svg className="h-4 w-4 transition-transform group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M5 12h14m-6-6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const CalculatorIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="4" y="2" width="16" height="20" rx="2"/>
    <path d="M8 6h8M8 10h2m4 0h2M8 14h2m4 0h2M8 18h2m4 0h2" strokeLinecap="round"/>
  </svg>
);

const CloseIcon = () => (
  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round"/>
  </svg>
);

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
        <div className="absolute inset-0 bg-gradient-to-br from-background/95 via-background/85 to-primary/20 dark:from-background/98 dark:via-background/92 dark:to-primary/10" />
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
      <div className="absolute top-4 sm:top-6 right-4 sm:right-6 z-20">
        <ThemeToggle />
      </div>

      {/* Brand Logo - Top Left */}
      <div className="absolute top-4 sm:top-6 left-4 sm:left-6 z-20 flex items-center gap-2">
        <div className="p-1.5 bg-primary/10 rounded-lg backdrop-blur-sm">
          <SparkleIcon />
        </div>
        <span className="font-bold text-base sm:text-lg text-foreground hidden sm:inline">FreshWash</span>
      </div>

      {/* Hero Content */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center pt-16 pb-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center space-y-5 sm:space-y-6 w-full">
          {/* Animated Word Heading */}
          <div className="space-y-0.5 sm:space-y-1">
            <h1 className="text-2xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold leading-tight overflow-hidden">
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
            <h1 className="text-2xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold leading-tight animate-fade-in">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-foreground via-foreground to-muted-foreground">
                Zero Hassle
              </span>
            </h1>
          </div>
          
          {/* Animated Subtext */}
          <p className="text-sm sm:text-base lg:text-lg text-muted-foreground max-w-lg mx-auto leading-relaxed animate-fade-in px-2" style={{ animationDelay: '0.3s' }}>
            Experience <span className="text-primary font-medium">premium laundry care</span> with real-time tracking.
          </p>

          {/* Track Order Form */}
          <form 
            onSubmit={handleTrackOrder} 
            className="max-w-lg mx-auto animate-fade-in group w-full px-2" 
            style={{ animationDelay: '0.5s' }}
          >
            <div className="relative flex items-center gap-1.5 sm:gap-2 p-1.5 sm:p-2 bg-card/80 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-2xl border border-border/50 transition-all duration-300 hover:shadow-primary/20 hover:border-primary/30 focus-within:shadow-primary/30 focus-within:border-primary/50">
              <div className="relative flex-1">
                <div className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary">
                  <SearchIcon />
                </div>
                <Input
                  type="text"
                  placeholder="e.g., ORD-ABC123"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  className="pl-10 sm:pl-12 h-11 sm:h-14 text-sm sm:text-base lg:text-lg border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground/60"
                />
              </div>
              <Button 
                type="submit" 
                size="lg" 
                className="h-9 sm:h-12 px-4 sm:px-6 lg:px-8 rounded-xl sm:rounded-2xl gap-1.5 sm:gap-2 shadow-lg bg-gradient-to-r from-primary to-primary hover:from-primary/90 hover:to-primary/80 transition-all duration-300 hover:scale-105 hover:shadow-xl text-sm sm:text-base group"
              >
                <span className="hidden sm:inline">Track</span>
                <span className="sm:hidden">Go</span>
                <ArrowIcon />
              </Button>
            </div>
          </form>

          <div className="animate-fade-in pt-1" style={{ animationDelay: '0.6s' }}>
            <Button 
              variant="outline"
              size="sm"
              onClick={() => setShowCalculator(true)}
              className="gap-2 border-primary/30 hover:border-primary hover:bg-primary/5 transition-all duration-300 text-xs sm:text-sm px-4 sm:px-6"
            >
              <CalculatorIcon />
              <span>Get Price Estimate</span>
            </Button>
          </div>

          {/* Animated Stats */}
          <div className="flex items-center justify-center gap-6 sm:gap-10 lg:gap-16 pt-4 sm:pt-8 animate-fade-in" style={{ animationDelay: '0.7s' }}>
            {[
              { value: '5,000+', label: 'Orders', delay: 0 },
              { value: '4.9★', label: 'Rating', delay: 0.1 },
              { value: '24hr', label: 'Express', delay: 0.2 },
            ].map((stat) => (
              <div 
                key={stat.label}
                className="text-center group cursor-default"
              >
                <div 
                  className="text-lg sm:text-2xl lg:text-3xl font-bold text-foreground transition-all duration-300 group-hover:text-primary group-hover:scale-110"
                  style={{ animationDelay: `${0.8 + stat.delay}s` }}
                >
                  {stat.value}
                </div>
                <div className="text-[10px] sm:text-xs lg:text-sm text-muted-foreground mt-0.5 transition-colors group-hover:text-foreground">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          {/* Staff Login Link */}
          <div className="pt-4 sm:pt-8 animate-fade-in" style={{ animationDelay: '0.9s' }}>
            <button
              onClick={() => navigate('/auth')}
              className="text-xs sm:text-sm text-muted-foreground/70 hover:text-primary transition-colors underline-offset-4 hover:underline"
            >
              Staff Login
            </button>
          </div>
        </div>

        {/* Bottom Gradient */}
        <div className="absolute bottom-0 left-0 right-0 h-32 sm:h-40 bg-gradient-to-t from-background via-background/50 to-transparent" />
      </div>

      {/* Pricing Calculator Modal */}
      {showCalculator && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-background/80 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCalculator(false);
          }}
        >
          <div className="relative w-full max-w-2xl max-h-[90vh] overflow-auto animate-in zoom-in-95 duration-200">
            <Button
              variant="ghost"
              size="icon"
              className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 z-10 h-8 w-8 rounded-full bg-card shadow-lg hover:bg-muted"
              onClick={() => setShowCalculator(false)}
            >
              <CloseIcon />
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
