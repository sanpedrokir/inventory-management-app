import { useState, useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { fetchCategories, type InventoryItem } from "@/lib/inventory";

export function ItemForm({ item }: { item?: InventoryItem }) {
  const nav = useNavigate();
  const qc = useQueryClient();
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });

  const [form, setForm] = useState({
    name: item?.name ?? "",
    category_id: item?.category_id ?? "",
    description: item?.description ?? "",
    sku: item?.sku ?? "",
    location: item?.location ?? "",
    minimum_stock_level: item?.minimum_stock_level ?? 5,
    initial_stock: 0,
  });

  useEffect(() => {
    if (item) setForm({
      name: item.name,
      category_id: item.category_id ?? "",
      description: item.description ?? "",
      sku: item.sku ?? "",
      location: item.location ?? "",
      minimum_stock_level: item.minimum_stock_level,
      initial_stock: 0,
    });
  }, [item]);

  const save = useMutation({
    mutationFn: async () => {
      if (!form.name.trim()) throw new Error("Name is required");
      const payload = {
        name: form.name,
        category_id: form.category_id || null,
        description: form.description || null,
        sku: form.sku || null,
        location: form.location || null,
        minimum_stock_level: Number(form.minimum_stock_level) || 0,
      };
      if (item) {
        const { error } = await supabase.from("inventory_items").update(payload).eq("id", item.id);
        if (error) throw error;
      } else {
        const { data, error } = await supabase.from("inventory_items").insert(payload).select().single();
        if (error) throw error;
        const init = Number(form.initial_stock) || 0;
        if (init > 0) {
          await supabase.from("stock_movements").insert({
            inventory_item_id: data.id,
            movement_type: "in",
            quantity: init,
            reason: "Initial stock",
          });
        }
      }
    },
    onSuccess: () => {
      toast.success(item ? "Item updated" : "Item created");
      qc.invalidateQueries({ queryKey: ["items"] });
      qc.invalidateQueries({ queryKey: ["movements"] });
      nav({ to: "/items" });
    },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <Card style={{ boxShadow: "var(--shadow-card)" }}>
      <CardContent className="p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2 col-span-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. MacBook Pro 14" />
          </div>
          <div className="space-y-2">
            <Label>Category</Label>
            <Select value={form.category_id} onValueChange={(v) => setForm({ ...form, category_id: v })}>
              <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
              <SelectContent>
                {categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="sku">SKU</Label>
            <Input id="sku" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="e.g. LP-001" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input id="location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. Shelf A2" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="min">Minimum stock level</Label>
            <Input id="min" type="number" min={0} value={form.minimum_stock_level} onChange={(e) => setForm({ ...form, minimum_stock_level: Number(e.target.value) })} />
          </div>
          <div className="space-y-2 col-span-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
          </div>
          {!item && (
            <div className="space-y-2 col-span-2">
              <Label htmlFor="initial">Initial stock (optional)</Label>
              <Input id="initial" type="number" min={0} value={form.initial_stock} onChange={(e) => setForm({ ...form, initial_stock: Number(e.target.value) })} />
            </div>
          )}
        </div>
        <div className="flex gap-2 pt-2">
          <Button onClick={() => save.mutate()} disabled={save.isPending}>{save.isPending ? "Saving…" : item ? "Save changes" : "Create item"}</Button>
          <Button variant="outline" onClick={() => nav({ to: "/items" })}>Cancel</Button>
        </div>
      </CardContent>
    </Card>
  );
}
