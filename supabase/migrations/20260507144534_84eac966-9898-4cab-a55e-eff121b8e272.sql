
CREATE TABLE public.inventory_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL,
  description text,
  stock integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.stock_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id uuid NOT NULL REFERENCES public.inventory_items(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('checkout','restock','adjustment')),
  quantity integer NOT NULL,
  notes text,
  performed_by text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ON public.stock_movements (item_id);
CREATE INDEX ON public.stock_movements (created_at DESC);

ALTER TABLE public.inventory_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_movements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read items" ON public.inventory_items FOR SELECT USING (true);
CREATE POLICY "Public insert items" ON public.inventory_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update items" ON public.inventory_items FOR UPDATE USING (true);
CREATE POLICY "Public delete items" ON public.inventory_items FOR DELETE USING (true);

CREATE POLICY "Public read movements" ON public.stock_movements FOR SELECT USING (true);
CREATE POLICY "Public insert movements" ON public.stock_movements FOR INSERT WITH CHECK (true);

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TRIGGER trg_items_updated
BEFORE UPDATE ON public.inventory_items
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
