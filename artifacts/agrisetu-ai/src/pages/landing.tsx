import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Activity, ShieldCheck, TrendingDown, Leaf, ArrowRight, Warehouse, Truck } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="px-6 py-4 border-b flex items-center justify-between bg-card">
        <div className="flex items-center gap-2 text-primary font-display font-bold text-xl tracking-tight">
          <Activity className="h-6 w-6" />
          AgriSetu AI
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-sm font-medium hover:text-primary transition-colors">
            Sign in
          </Link>
          <Link href="/register">
            <Button>Get Started</Button>
          </Link>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="px-6 py-24 md:py-32 max-w-6xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            Live Supply Chain Control
          </div>
          <h1 className="text-5xl md:text-7xl font-bold font-display tracking-tight text-foreground mb-6 leading-tight">
            Stop food waste before <br className="hidden md:block"/> it happens.
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            AI-powered risk optimization for the perishable supply chain. 
            Predict spoilage, prioritize deliveries, and command your inventory with precision.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register">
              <Button size="lg" className="w-full sm:w-auto text-base gap-2">
                Deploy AgriSetu AI <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/architecture">
              <Button variant="outline" size="lg" className="w-full sm:w-auto text-base">
                How it works
              </Button>
            </Link>
          </div>
        </section>

        {/* The Problem Section */}
        <section className="bg-muted/50 border-y py-24">
          <div className="max-w-6xl mx-auto px-6">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-display font-bold mb-4">The Invisible Bleed</h2>
                <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                  Up to 30% of perishable goods never reach the consumer. Temperature breaches, transit delays, and blind inventory management result in billions of dollars in lost revenue and devastating environmental impact.
                </p>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-1 bg-destructive/10 p-2 rounded text-destructive"><TrendingDown className="h-5 w-5" /></div>
                    <div>
                      <h4 className="font-semibold">Reactive Management</h4>
                      <p className="text-sm text-muted-foreground">Most supply chains only know a batch has spoiled after it arrives.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="mt-1 bg-primary/10 p-2 rounded text-primary"><ShieldCheck className="h-5 w-5" /></div>
                    <div>
                      <h4 className="font-semibold">Proactive Command</h4>
                      <p className="text-sm text-muted-foreground">AgriSetu AI scores every batch dynamically. You know exactly what needs to move first.</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-card border rounded-2xl p-8 shadow-sm">
                <div className="space-y-6">
                  <div className="flex justify-between items-end border-b pb-4">
                    <div>
                      <div className="text-sm text-muted-foreground font-medium mb-1">High Risk Batch Alert</div>
                      <div className="font-display font-semibold text-xl">BATCH-8924 • Strawberries</div>
                    </div>
                    <div className="text-destructive font-bold text-2xl">92% Risk</div>
                  </div>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Current Temp</span>
                      <span className="font-medium text-destructive">6.5°C (Target: 2°C)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Transit Delay</span>
                      <span className="font-medium text-amber-600">4 Hours</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Remaining Shelf Life</span>
                      <span className="font-medium">1.2 Days</span>
                    </div>
                  </div>
                  <Button className="w-full bg-destructive hover:bg-destructive/90 text-white">
                    Reroute to Nearest Kitchen
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features / Roles */}
        <section className="py-24 max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-display font-bold mb-12">One Platform. Every Node.</h2>
          <div className="grid md:grid-cols-3 gap-8 text-left">
            <div className="p-6 border rounded-xl bg-card hover:border-primary/50 transition-colors">
              <Warehouse className="h-8 w-8 text-primary mb-4" />
              <h3 className="font-semibold text-lg mb-2">Warehouses</h3>
              <p className="text-muted-foreground text-sm">Monitor facility health scores and environmental metrics to ensure optimal storage conditions.</p>
            </div>
            <div className="p-6 border rounded-xl bg-card hover:border-primary/50 transition-colors">
              <Truck className="h-8 w-8 text-secondary mb-4" />
              <h3 className="font-semibold text-lg mb-2">Distributors</h3>
              <p className="text-muted-foreground text-sm">Dynamically prioritize shipments based on AI spoilage risk rather than simple FIFO.</p>
            </div>
            <div className="p-6 border rounded-xl bg-card hover:border-primary/50 transition-colors">
              <Leaf className="h-8 w-8 text-emerald-500 mb-4" />
              <h3 className="font-semibold text-lg mb-2">Retail & Kitchens</h3>
              <p className="text-muted-foreground text-sm">Receive alerts before receiving degraded stock. Reroute expiring goods to fast-moving channels.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-12 bg-card text-center">
        <div className="flex items-center justify-center gap-2 text-primary font-display font-bold text-xl mb-4">
          <Activity className="h-6 w-6" />
          AgriSetu AI
        </div>
        <p className="text-muted-foreground text-sm">Mission critical supply chain intelligence.</p>
      </footer>
    </div>
  );
}
