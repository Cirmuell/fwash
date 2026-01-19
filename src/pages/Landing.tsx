import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { WashingMachine, Sparkles, Clock, Shield, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/10">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
                <WashingMachine className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">LaundryPro</span>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={() => navigate('/track')}>
                Track Order
              </Button>
              <Button onClick={() => navigate('/auth')}>
                Staff Login
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent/20 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="text-center lg:text-left space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
                <Sparkles className="h-4 w-4" />
                Professional Laundry Services
              </div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight">
                Fresh Clothes,{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
                  Zero Hassle
                </span>
              </h1>
              
              <p className="text-lg text-muted-foreground max-w-xl mx-auto lg:mx-0">
                Experience premium laundry services with real-time tracking, 
                professional care, and convenient pickup & delivery. 
                Your clothes deserve the best treatment.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Button size="lg" className="gap-2" onClick={() => navigate('/track')}>
                  Track Your Order
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button size="lg" variant="outline" onClick={() => navigate('/auth')}>
                  Staff Portal
                </Button>
              </div>

              {/* Trust badges */}
              <div className="flex flex-wrap gap-6 justify-center lg:justify-start pt-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-5 w-5 text-success" />
                  <span>500+ Happy Customers</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-5 w-5 text-success" />
                  <span>24hr Express Service</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-5 w-5 text-success" />
                  <span>Eco-Friendly Products</span>
                </div>
              </div>
            </div>

            {/* Right Content - Feature Cards */}
            <div className="relative">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <FeatureCard
                    icon={Clock}
                    title="Quick Turnaround"
                    description="Get your clothes back within 24-48 hours"
                    className="bg-gradient-to-br from-primary/10 to-primary/5"
                  />
                  <FeatureCard
                    icon={Shield}
                    title="Quality Guaranteed"
                    description="Professional care for all fabric types"
                    className="bg-gradient-to-br from-accent/10 to-accent/5"
                  />
                </div>
                <div className="space-y-4 mt-8">
                  <FeatureCard
                    icon={WashingMachine}
                    title="Modern Equipment"
                    description="State-of-the-art washing machines"
                    className="bg-gradient-to-br from-success/10 to-success/5"
                  />
                  <FeatureCard
                    icon={Sparkles}
                    title="Premium Service"
                    description="Attention to every detail"
                    className="bg-gradient-to-br from-warning/10 to-warning/5"
                  />
                </div>
              </div>

              {/* Floating stats */}
              <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-card shadow-xl rounded-2xl p-4 border flex items-center gap-6">
                <div className="text-center px-4">
                  <div className="text-2xl font-bold text-primary">5,000+</div>
                  <div className="text-xs text-muted-foreground">Orders Completed</div>
                </div>
                <div className="w-px h-10 bg-border" />
                <div className="text-center px-4">
                  <div className="text-2xl font-bold text-primary">4.9★</div>
                  <div className="text-xs text-muted-foreground">Customer Rating</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({ 
  icon: Icon, 
  title, 
  description, 
  className = '' 
}: { 
  icon: React.ElementType; 
  title: string; 
  description: string;
  className?: string;
}) {
  return (
    <div className={`p-6 rounded-2xl border backdrop-blur-sm ${className}`}>
      <div className="w-12 h-12 rounded-xl bg-background/80 flex items-center justify-center mb-4 shadow-sm">
        <Icon className="h-6 w-6 text-primary" />
      </div>
      <h3 className="font-semibold mb-1">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
