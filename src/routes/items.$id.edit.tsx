import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { fetchItem } from "@/lib/inventory";
import { ItemForm } from "@/components/ItemForm";

export const Route = createFileRoute("/items/$id/edit")({
  head: () => ({ meta: [{ title: "Edit Item — StockHub" }] }),
  component: EditItem,
});

function EditItem() {
  const { id } = Route.useParams();
  const { data, isLoading } = useQuery({ queryKey: ["item", id], queryFn: () => fetchItem(id) });

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Edit Item</h1>
        <p className="text-muted-foreground mt-1">Update item details and stock.</p>
      </div>
      {isLoading ? <p className="text-sm text-muted-foreground">Loading…</p> : data ? <ItemForm item={data} /> : <p>Item not found.</p>}
    </div>
  );
}