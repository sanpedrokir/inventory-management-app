import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchItems } from "@/lib/inventory";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { ShoppingCart } from "lucide-react";
import { z } from "zod";
import { zodValidator, fallback } from "@tanstack/zod-adapter";

const searchSchema = z.object({
  itemId: fallback(z.string(), "").default(""),
});

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — StockHub" }] }),
  validateSearch: zodValidator(searchSchema),
  component: CheckoutPage,
});

function CheckoutPage() {
  const qc = useQueryClient();
  const { itemId: initialItemId } = Route.useSearch();
  const { data: items = [] } = useQuery({ queryKey: ["items"], queryFn: fetchItems });
  const [itemId, setItemId] = useState(initialItemId);
  const [qty, setQty] = useState(1);
  const [checkedOutTo, setCheckedOutTo] = useState("");
  const [reason, setReason] = useState("");
  const [remarks, setRemarks] = useState("");

  useEffect(() => { if (initialItemId) setItemId(initialItemId); }, [initialItemId]);

  const selected = items.find((i) => i.id === itemId);

  const submit = useMutation({
    mutationFn: async () => {
      if (!selected) throw new Error("Pick an item");
      if (!checkedOutTo.trim()) throw new Error("Please specify who is checking it out");
      if (qty < 1) throw new Error("Quantity must be greater than 0");
      if (qty > selected.balance) throw new Error(`Only ${selected.balance} in stock`);
      const { error } = await supabase.from("stock_movements").insert({
        inventory_item_id: selected.id,
        movement_type: "out",
        quantity: qty,
        checked_out_to: checkedOutTo,
        reason: reason || null,
        remarks: remarks || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Item checked out");
      qc.invalidateQueries({ queryKey: ["items"] });
      qc.invalidateQueries({ queryKey: ["movements"] });
      setQty(1); setReason(""); setRemarks(""); setCheckedOutTo("");
    },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight flex items-center gap-2">
          <ShoppingCart className="size-7 text-primary" /> Checkout Item
        </h1>
        <p className="text-muted-foreground mt-1">Record items being taken out of stock.</p>
      </div>

      <Card style={{ boxShadow: "var(--shadow-card)" }}>
        <CardContent className="p-6 space-y-4">
          <div className="space-y-2">
            <Label>Item</Label>
            <Select value={itemId} onValueChange={setItemId}>
              <SelectTrigger><SelectValue placeholder="Select an item" /></SelectTrigger>
              <SelectContent>
                {items.map((i) => (
                  <SelectItem key={i.id} value={i.id} disabled={i.balance <= 0}>
                    {i.name} — {i.balance} in stock
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selected && (
              <p className="text-xs text-muted-foreground">Available: <span className={selected.balance < selected.minimum_stock_level ? "text-destructive font-medium" : "font-medium"}>{selected.balance}</span></p>
            )}
          </div>
          <div className="space-y-2">
            <Label>Quantity</Label>
            <Input type="number" min={1} max={selected?.balance ?? undefined} value={qty} onChange={(e) => setQty(Number(e.target.value))} />
            {selected && qty > selected.balance && (
              <p className="text-xs text-destructive">Exceeds available stock ({selected.balance})</p>
            )}
          </div>
          <div className="space-y-2">
            <Label>Checked out to</Label>
            <Input value={checkedOutTo} onChange={(e) => setCheckedOutTo(e.target.value)} placeholder="Person or team" />
          </div>
          <div className="space-y-2">
            <Label>Reason</Label>
            <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. New hire onboarding" />
          </div>
          <div className="space-y-2">
            <Label>Remarks</Label>
            <Textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} rows={2} />
          </div>
          <Button
            onClick={() => submit.mutate()}
            disabled={submit.isPending || !itemId || !selected || qty < 1 || qty > (selected?.balance ?? 0) || !checkedOutTo.trim()}
          >
            {submit.isPending ? "Submitting…" : "Check out"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
