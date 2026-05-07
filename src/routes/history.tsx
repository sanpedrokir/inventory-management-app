import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { fetchMovements } from "@/lib/inventory";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { Search } from "lucide-react";

export const Route = createFileRoute("/history")({
  head: () => ({ meta: [{ title: "History — StockHub" }] }),
  component: HistoryPage,
});

function HistoryPage() {
  const { data = [], isLoading } = useQuery({ queryKey: ["movements"], queryFn: fetchMovements });
  const [q, setQ] = useState("");
  const [type, setType] = useState<"all" | "in" | "out" | "adjustment">("all");

  const filtered = data.filter((m) => {
    const s = q.toLowerCase();
    const matchesQ =
      (m.item?.name ?? "").toLowerCase().includes(s) ||
      (m.checked_out_to ?? "").toLowerCase().includes(s) ||
      (m.reason ?? "").toLowerCase().includes(s) ||
      (m.remarks ?? "").toLowerCase().includes(s);
    const matchesT = type === "all" || m.movement_type === type;
    return matchesQ && matchesT;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Stock Movement History</h1>
        <p className="text-muted-foreground mt-1">Last 200 transactions across all items.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search item, person, reason…" className="pl-9" />
        </div>
        <Select value={type} onValueChange={(v) => setType(v as any)}>
          <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            <SelectItem value="in">IN</SelectItem>
            <SelectItem value="out">OUT</SelectItem>
            <SelectItem value="adjustment">Adjustment</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card style={{ boxShadow: "var(--shadow-card)" }}>
        <div className="divide-y divide-border">
          <div className="grid grid-cols-12 px-6 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">
            <div className="col-span-3">Item</div>
            <div className="col-span-1">Type</div>
            <div className="col-span-1">Qty</div>
            <div className="col-span-2">Reason</div>
            <div className="col-span-2">Checked out to</div>
            <div className="col-span-2">Remarks</div>
            <div className="col-span-1 text-right">Date</div>
          </div>
          {isLoading && <div className="px-6 py-8 text-sm text-muted-foreground">Loading…</div>}
          {!isLoading && filtered.length === 0 && <div className="px-6 py-8 text-sm text-muted-foreground">No movements found.</div>}
          {filtered.map((m) => {
            const isOut = m.movement_type === "out";
            return (
              <div key={m.id} className="grid grid-cols-12 px-6 py-3 items-center text-sm gap-2">
                <div className="col-span-3 font-medium truncate">{m.item?.name ?? "—"}</div>
                <div className="col-span-1">
                  <Badge variant={isOut ? "destructive" : "secondary"} className="uppercase">{m.movement_type}</Badge>
                </div>
                <div className={`col-span-1 font-medium ${isOut ? "text-destructive" : "text-success"}`}>
                  {isOut ? "−" : "+"}{m.quantity}
                </div>
                <div className="col-span-2 text-muted-foreground truncate">{m.reason ?? "—"}</div>
                <div className="col-span-2 text-muted-foreground truncate">{m.checked_out_to ?? "—"}</div>
                <div className="col-span-2 text-muted-foreground truncate">{m.remarks ?? "—"}</div>
                <div className="col-span-1 text-right text-muted-foreground text-xs">{new Date(m.created_at).toLocaleString()}</div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
