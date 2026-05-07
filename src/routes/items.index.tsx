import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchCategories, fetchItems } from "@/lib/inventory";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pencil, Plus, Trash2, Search, ShoppingCart, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { AddStockDialog } from "@/components/AddStockDialog";

export const Route = createFileRoute("/items/")({
  head: () => ({ meta: [{ title: "Inventory — StockHub" }] }),
  component: ItemsPage,
});

function ItemsPage() {
  const qc = useQueryClient();
  const nav = useNavigate();
  const { data = [], isLoading } = useQuery({ queryKey: ["items"], queryFn: fetchItems });
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });
  const [q, setQ] = useState("");
  const [categoryId, setCategoryId] = useState<string>("all");
  const [lowOnly, setLowOnly] = useState(false);

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("inventory_items").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Item deleted");
      qc.invalidateQueries({ queryKey: ["items"] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  const filtered = data.filter((i) => {
    const s = q.toLowerCase();
    const matchesQ =
      i.name.toLowerCase().includes(s) ||
      (i.sku ?? "").toLowerCase().includes(s) ||
      (i.category?.name ?? "").toLowerCase().includes(s) ||
      (i.location ?? "").toLowerCase().includes(s);
    const matchesCat = categoryId === "all" || i.category_id === categoryId;
    const matchesLow = !lowOnly || i.balance < i.minimum_stock_level;
    return matchesQ && matchesCat && matchesLow;
  });

  const lowCount = data.filter((i) => i.balance < i.minimum_stock_level).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Inventory Items</h1>
          <p className="text-muted-foreground mt-1">{data.length} items in stock</p>
        </div>
        <Button asChild>
          <Link to="/items/new"><Plus className="size-4 mr-1" /> Add Item</Link>
        </Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, SKU, location…" className="pl-9" />
        </div>
        <Select value={categoryId} onValueChange={setCategoryId}>
          <SelectTrigger className="w-[200px]"><SelectValue placeholder="All categories" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button
          variant={lowOnly ? "default" : "outline"}
          onClick={() => setLowOnly((v) => !v)}
        >
          <AlertTriangle className="size-4 mr-1" />
          Low stock only{lowCount > 0 && ` (${lowCount})`}
        </Button>
      </div>

      <Card style={{ boxShadow: "var(--shadow-card)" }}>
        <div className="divide-y divide-border">
          <div className="grid grid-cols-12 px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">
            <div className="col-span-3">Name</div>
            <div className="col-span-2">Category</div>
            <div className="col-span-2">Location</div>
            <div className="col-span-2">Stock / Min</div>
            <div className="col-span-3 text-right">Actions</div>
          </div>
          {isLoading && <div className="px-6 py-8 text-sm text-muted-foreground">Loading…</div>}
          {!isLoading && filtered.length === 0 && (
            <div className="px-6 py-12 text-center text-sm text-muted-foreground">
              No items found. <Link to="/items/new" className="text-primary hover:underline">Add your first item</Link>.
            </div>
          )}
          {filtered.map((i) => {
            const low = i.balance < i.minimum_stock_level;
            return (
              <div key={i.id} className={`grid grid-cols-12 px-6 py-4 items-center ${low ? "bg-destructive/5" : ""}`}>
                <div className="col-span-3">
                  <p className="font-medium">{i.name}</p>
                  {i.sku && <p className="text-xs font-mono text-muted-foreground">{i.sku}</p>}
                </div>
                <div className="col-span-2 text-sm text-muted-foreground">{i.category?.name ?? "—"}</div>
                <div className="col-span-2 text-sm text-muted-foreground">{i.location ?? "—"}</div>
                <div className="col-span-2">
                  <div className="flex flex-col items-start gap-1">
                    <span className="text-sm font-medium">{i.balance} / {i.minimum_stock_level}</span>
                    {low && (
                      <Badge variant="destructive" className="gap-1">
                        <AlertTriangle className="size-3" /> Low Stock
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="col-span-3 flex justify-end gap-1">
                  <AddStockDialog itemId={i.id} itemName={i.name} />
                  <Button size="sm" variant="outline" onClick={() => nav({ to: "/checkout", search: { itemId: i.id } as any })}>
                    <ShoppingCart className="size-4 mr-1" /> Checkout
                  </Button>
                  <Button asChild size="icon" variant="ghost"><Link to="/items/$id/edit" params={{ id: i.id }}><Pencil className="size-4" /></Link></Button>
                  <Button size="icon" variant="ghost" onClick={() => { if (confirm(`Delete ${i.name}?`)) del.mutate(i.id); }}>
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
