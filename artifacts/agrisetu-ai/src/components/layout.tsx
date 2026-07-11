import React from "react";
import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, Package, Warehouse, Truck, 
  BellRing, FileText, ShoppingCart, Activity, 
  Settings, LogOut, Menu
} from "lucide-react";
import { cn } from "@/lib/utils";
import { clearToken } from "@/lib/auth";
import { useGetCurrentUser } from "@workspace/api-client-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const { data: user } = useGetCurrentUser();

  const handleLogout = () => {
    clearToken();
    setLocation("/login");
  };

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Inventory", href: "/inventory", icon: Package },
    { name: "Warehouses", href: "/warehouses", icon: Warehouse },
    { name: "Shipments", href: "/shipments", icon: Truck },
    { name: "Orders", href: "/orders", icon: ShoppingCart },
    { name: "Alerts", href: "/alerts", icon: BellRing },
    { name: "Reports", href: "/reports", icon: FileText },
    { name: "Architecture", href: "/architecture", icon: Activity },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Mobile header */}
      <div className="md:hidden flex items-center justify-between p-4 border-b bg-card">
        <div className="flex items-center gap-2 text-primary font-display font-bold text-xl">
          <Activity className="h-6 w-6" />
          AgriSetu AI
        </div>
        <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2">
          <Menu className="h-6 w-6" />
        </button>
      </div>

      {/* Sidebar */}
      <div className={cn(
        "fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r flex flex-col transition-transform duration-200 ease-in-out md:translate-x-0 md:static",
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-6 border-b flex items-center gap-3">
          <div className="bg-primary text-primary-foreground p-2 rounded-lg">
            <Activity className="h-5 w-5" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight text-sidebar-foreground">AgriSetu AI</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                  isActive 
                    ? "bg-primary text-primary-foreground" 
                    : "text-sidebar-foreground hover:bg-sidebar-accent"
                )}
              >
                <item.icon className={cn("h-5 w-5", isActive ? "text-primary-foreground" : "text-muted-foreground")} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t">
          <div className="mb-4 px-3 flex flex-col">
            <span className="text-sm font-semibold truncate">{user?.name || 'User'}</span>
            <span className="text-xs text-muted-foreground uppercase tracking-wider">{user?.role?.replace('_', ' ')}</span>
          </div>
          
          <Link 
            href="/settings"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-sidebar-foreground hover:bg-sidebar-accent w-full"
          >
            <Settings className="h-5 w-5 text-muted-foreground" />
            Settings
          </Link>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-destructive hover:bg-destructive/10 w-full mt-1 transition-colors"
          >
            <LogOut className="h-5 w-5" />
            Sign out
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
      
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}
    </div>
  );
}
