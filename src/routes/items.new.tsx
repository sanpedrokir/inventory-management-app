import { createFileRoute } from "@tanstack/react-router";
import { ItemForm } from "@/components/ItemForm";

export const Route = createFileRoute("/items/new")({
  head: () => ({ meta: [{ title: "Add Item — StockHub" }] }),
  component: () => (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Add Item</h1>
        <p className="text-muted-foreground mt-1">Create a new inventory item.</p>
      </div>
      <ItemForm />
    </div>
  ),
});