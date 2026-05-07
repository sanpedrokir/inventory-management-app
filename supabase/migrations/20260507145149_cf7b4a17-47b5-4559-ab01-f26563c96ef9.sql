
-- Drop existing tables (safe: app just initialized)
DROP TABLE IF EXISTS public.stock_movements CASCADE;
DROP TABLE IF EXISTS public.inventory_items CASCADE;

-- Categories
CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Inventory items
CREATE TABLE public.inventory_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  name text NOT NULL,
  description text,
  sku text UNIQUE,
  location text,
  minimum_stock_level integer NOT NULL DEFAULT 5,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ON public.inventory_items (category_id);

CREATE TRIGGER trg_items_updated
BEFORE UPDATE ON public.inventory_items
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Stock movements
CREATE TABLE public.stock_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  inventory_item_id uuid NOT NULL REFERENCES public.inventory_items(id) ON DELETE CASCADE,
  movement_type text NOT NULL CHECK (movement_type IN ('in','out','adjustment')),
  quantity integer NOT NULL,
  reason text,
  checked_out_to text,
  remarks text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ON public.stock_movements (inventory_item_id);
CREATE INDEX ON public.stock_movements (created_at DESC);

-- RLS
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_movements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read categories" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Public insert categories" ON public.categories FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update categories" ON public.categories FOR UPDATE USING (true);
CREATE POLICY "Public delete categories" ON public.categories FOR DELETE USING (true);

CREATE POLICY "Public read items" ON public.inventory_items FOR SELECT USING (true);
CREATE POLICY "Public insert items" ON public.inventory_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update items" ON public.inventory_items FOR UPDATE USING (true);
CREATE POLICY "Public delete items" ON public.inventory_items FOR DELETE USING (true);

CREATE POLICY "Public read movements" ON public.stock_movements FOR SELECT USING (true);
CREATE POLICY "Public insert movements" ON public.stock_movements FOR INSERT WITH CHECK (true);
