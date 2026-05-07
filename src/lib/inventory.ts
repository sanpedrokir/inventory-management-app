import { supabase } from "@/integrations/supabase/client";

export type Category = {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
};

export type InventoryItem = {
  id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  sku: string | null;
  location: string | null;
  minimum_stock_level: number;
  created_at: string;
  updated_at: string;
};

export type ItemWithBalance = InventoryItem & {
  category?: { name: string } | null;
  balance: number;
};

export type StockMovement = {
  id: string;
  inventory_item_id: string;
  movement_type: "in" | "out" | "adjustment";
  quantity: number;
  reason: string | null;
  checked_out_to: string | null;
  remarks: string | null;
  created_at: string;
};

export async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase.from("categories").select("*").order("name");
  if (error) throw error;
  return data as Category[];
}

export async function fetchItems(): Promise<ItemWithBalance[]> {
  const [{ data: items, error: e1 }, { data: balances, error: e2 }] = await Promise.all([
    supabase.from("inventory_items").select("*, category:categories(name)").order("name"),
    supabase.from("item_stock_balances").select("*"),
  ]);
  if (e1) throw e1;
  if (e2) throw e2;
  const map = new Map<string, number>();
  (balances ?? []).forEach((b: any) => map.set(b.inventory_item_id, b.balance));
  return (items ?? []).map((i: any) => ({ ...i, balance: map.get(i.id) ?? 0 })) as ItemWithBalance[];
}

export async function fetchItem(id: string): Promise<InventoryItem | null> {
  const { data, error } = await supabase.from("inventory_items").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data as InventoryItem | null;
}

export async function fetchMovements(): Promise<(StockMovement & { item?: { name: string } | null })[]> {
  const { data, error } = await supabase
    .from("stock_movements")
    .select("*, item:inventory_items(name)")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw error;
  return data as any;
}
