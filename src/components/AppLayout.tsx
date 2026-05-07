import { Link, Outlet, useLocation } from "@tanstack/react-router";
import { LayoutDashboard, Boxes, PlusCircle, ShoppingCart, History, Package, Tag } from "lucide-react";
import { cn } from "@/lib/utils";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/items", label: "Inventory", icon: Boxes },
  { to: "/categories", label: "Categories", icon: Tag },
  { to: "/items/new", label: "Add Item", icon: PlusCircle },
  { to: "/checkout", label: "Checkout", icon: ShoppingCart },
  { to: "/history", label: "History", icon: History },
];

export function AppLayout() {
  const { pathname } = useLocation();
  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <aside className="w-64 shrink-0 border-r border-border bg-card flex flex-col">
        <div className="px-6 py-6 flex items-center gap-2 border-b border-border">
          <div className="size-9 rounded-lg flex items-center justify-center text-primary-foreground"
               style={{ backgroundImage: "var(--gradient-primary)" }}>
            <Package className="size-5" />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight">StockHub</p>
            <p className="text-xs text-muted-foreground">Inventory Manager</p>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {nav.map((n) => {
            const Icon = n.icon;
            const active = pathname === n.to || (n.to !== "/" && pathname.startsWith(n.to));
            return (
              <Link
                key={n.to}
                to={n.to}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors",
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
              >
                <Icon className="size-4" />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 text-xs text-muted-foreground border-t border-border">
          v1.0 · Lovable Cloud
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto px-8 py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}