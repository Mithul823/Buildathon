import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { 
  TrendingDown, 
  Shield, 
  Brain, 
  PiggyBank, 
  ArrowRight,
  CheckCircle2,
  BarChart3,
  Wallet
} from "lucide-react";

const Index = () => {
  const features = [
    {
      icon: TrendingDown,
      title: "Track All Debts",
      description: "Consolidate and manage all your debts in one intuitive dashboard"
    },
    {
      icon: Brain,
      title: "AI-Powered Planning",
      description: "Get personalized payment strategies from our intelligent AI advisor"
    },
    {
      icon: BarChart3,
      title: "Smart Analytics",
      description: "Visualize your progress with detailed charts and insights"
    },
    {
      icon: PiggyBank,
      title: "Savings Goals",
      description: "Build healthy savings habits alongside debt repayment"
    }
  ];

  const benefits = [
    "Personalized debt payoff strategies",
    "Real-time transaction tracking",
    "Payment reminders & notifications",
    "Financial education resources",
    "Secure & private data handling"
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <header className="bg-gradient-hero relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyek0zNiAyNHYySDI0di0yaDEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        
        <nav className="container mx-auto px-6 py-6 flex items-center justify-between relative z-10">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-accent flex items-center justify-center">
              <Wallet className="w-6 h-6 text-accent-foreground" />
            </div>
            <span className="text-2xl font-bold text-primary-foreground">MoneyMend</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/auth?mode=login">
              <Button  size="sm">Log In</Button>
            </Link>
            <Link to="/auth?mode=signup">
              <Button  size="sm">Get Started</Button>
            </Link>
          </div>
        </nav>

        <div className="container mx-auto px-6 py-20 md:py-32 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-accent/20 text-accent-foreground px-4 py-2 rounded-full mb-6 animate-fade-in">
              <Shield className="w-4 h-4" />
              <span className="text-sm font-medium">"Control Your Money, Before it Controls You."</span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-extrabold text-primary-foreground mb-6 leading-tight animate-slide-up">
              Take Control of Your
              <span className="text-gradient-accent block">Financial Freedom</span>
            </h1>
            
            <p className="text-lg md:text-xl text-primary-foreground/80 mb-10 animate-slide-up stagger-1">
              India's smartest debt management platform. Track debts, create AI-powered payment plans, and achieve financial peace of mind.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up stagger-2">
              <Link to="/auth?mode=signup">
                <Button variant="hero-outline" size="xl" className="w-full sm:w-auto text-primary-foreground">
                  Start Free Today
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link to="/auth?mode=login">
                <Button variant="hero" size="xl" className="w-full sm:w-auto text-primary-foreground">
                  I Have an Account
                </Button>
              </Link>
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" />
      </header>

      {/* Features Section */}
      <section className="py-20 md:py-32">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Everything You Need to
              <span className="text-gradient-primary"> Become Debt-Free</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Powerful tools designed specifically for the Indian market to help you manage and eliminate debt
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <Card key={index}  className="group">
                <CardContent className="p-6">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-accent flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                    <feature.icon className="w-7 h-7 text-accent-foreground" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-gradient-to-b from-secondary/50 to-background">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                Why Choose <span className="text-gradient-accent">MoneyMend?</span>
              </h2>
              <p className="text-muted-foreground text-lg mb-8">
                We understand the unique financial challenges faced in India. Our platform is built with you in mind, offering INR-focused tools and culturally relevant financial guidance.
              </p>
              <ul className="space-y-4">
                {benefits.map((benefit, index) => (
                  <li key={index} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-accent/20 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4 text-accent" />
                    </div>
                    <span className="font-medium">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="relative">
              <Card  className="p-8 transform rotate-3 hover:rotate-0 transition-transform duration-500">
                <div className="text-center">
                  <p className="text-primary-foreground/80 mb-2">Average User Saves</p>
                  <p className="text-5xl font-extrabold mb-2">₹2.5L</p>
                  <p className="text-primary-foreground/80">in interest payments</p>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Courses & Partners Section */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Learn & Grow with <span className="text-gradient-primary">Expert Resources</span>
            </h2>
            <p className="text-muted-foreground text-lg">
              Access free financial courses and trusted partner services
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <Card variant="accent" className="group cursor-pointer">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-gold mx-auto mb-4 flex items-center justify-center">
                  <span className="text-2xl font-bold">📚</span>
                </div>
                <h3 className="text-xl font-bold mb-2">Financial Literacy 101</h3>
                <p className="text-muted-foreground mb-4">Learn budgeting, saving, and smart spending habits</p>
                <span className="text-accent font-semibold">Free Course →</span>
              </CardContent>
            </Card>

            <Card variant="accent" className="group cursor-pointer">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-primary mx-auto mb-4 flex items-center justify-center">
                  <span className="text-2xl">📈</span>
                </div>
                <h3 className="text-xl font-bold mb-2">Investment Basics</h3>
                <p className="text-muted-foreground mb-4">Start your investment journey with confidence</p>
                <span className="text-accent font-semibold">Free Course →</span>
              </CardContent>
            </Card>

            <Card variant="accent" className="group cursor-pointer">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-accent mx-auto mb-4 flex items-center justify-center">
                  <span className="text-2xl">🏦</span>
                </div>
                <h3 className="text-xl font-bold mb-2">Partner Banks</h3>
                <p className="text-muted-foreground mb-4">Explore consolidation loans from trusted banks</p>
                <span className="text-accent font-semibold">Learn More →</span>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-hero relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDM0djItSDI0di0yaDEyek0zNiAyNHYySDI0di0yaDEyeiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        <div className="container mx-auto px-6 text-center relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-6">
            Ready to Start Your Journey to Financial Freedom?
          </h2>
          <p className="text-primary-foreground/80 text-lg mb-8 max-w-2xl mx-auto">
            Join thousands of Indians who have taken control of their finances with MoneyMend
          </p>
          <Link to="/auth?mode=signup">
            <Button variant="hero" size="xl" className="text-primary-foreground">
              Create Free Account
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-accent flex items-center justify-center">
                <Wallet className="w-5 h-5 text-accent-foreground" />
              </div>
              <span className="text-xl font-bold">MoneyMend</span>
            </div>
            <p className="text-muted-foreground text-sm">
              © 2025 MoneyMend. Made with ❤️ for India.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
