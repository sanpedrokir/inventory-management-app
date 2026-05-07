import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { fetchItems, fetchMovements } from "@/lib/inventory";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Boxes, Package, TrendingDown } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Dashboard — StockHub" }] }),
  component: Dashboard,
});

function Dashboard() {
  const items = useQuery({ queryKey: ["items"], queryFn: fetchItems });
  const moves = useQuery({ queryKey: ["movements"], queryFn: fetchMovements });

  const data = items.data ?? [];
  const totalItems = data.length;
  const totalUnits = data.reduce((s, i) => s + i.balance, 0);
  const lowStock = data.filter((i) => i.balance < i.minimum_stock_level);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of your inventory and recent activity.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard label="Item Types" value={totalItems} icon={<Boxes className="size-5" />} />
        <StatCard label="Total Units" value={totalUnits} icon={<Package className="size-5" />} />
        <StatCard
          label="Low Stock"
          value={lowStock.length}
          icon={<AlertTriangle className="size-5" />}
          tone={lowStock.length > 0 ? "warning" : "default"}
        />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2"><TrendingDown className="size-4 text-warning" /> Low Stock Alerts</CardTitle>
          <Link to="/items" className="text-sm text-primary hover:underline">View all</Link>
        </CardHeader>
        <CardContent>
          {lowStock.length === 0 ? (
            <p className="text-sm text-muted-foreground">All items are well stocked. 🎉</p>
          ) : (
            <ul className="divide-y divide-border">
              {lowStock.map((i) => (
                <li key={i.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium">{i.name}</p>
                    <p className="text-xs text-muted-foreground">{i.category?.name ?? "Uncategorized"} · min {i.minimum_stock_level}</p>
                  </div>
                  <Badge variant="destructive">{i.balance} left</Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Recent Activity</CardTitle></CardHeader>
        <CardContent>
          {(moves.data ?? []).length === 0 ? (
            <p className="text-sm text-muted-foreground">No movements yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {(moves.data ?? []).slice(0, 6).map((m) => (
                <li key={m.id} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-medium">{m.item?.name ?? "Item"}</p>
                    <p className="text-xs text-muted-foreground capitalize">{m.movement_type} · {new Date(m.created_at).toLocaleString()}</p>
                  </div>
                  <span className={m.movement_type === "out" ? "text-destructive font-medium" : "text-success font-medium"}>
                    {m.movement_type === "out" ? "−" : "+"}{m.quantity}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ label, value, icon, tone }: { label: string; value: number; icon: React.ReactNode; tone?: "default" | "warning" }) {
  return (
    <Card style={{ boxShadow: "var(--shadow-card)" }}>
      <CardContent className="p-6 flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-3xl font-semibold mt-1">{value}</p>
        </div>
        <div className={`size-11 rounded-lg flex items-center justify-center ${tone === "warning" ? "bg-warning/15 text-warning" : "bg-primary/10 text-primary"}`}>
          {icon}
        </div>
      </CardContent>
    </Card>
  );
}
