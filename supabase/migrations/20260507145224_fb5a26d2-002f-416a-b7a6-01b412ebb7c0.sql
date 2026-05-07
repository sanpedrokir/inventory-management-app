
CREATE OR REPLACE VIEW public.item_stock_balances
WITH (security_invoker = true) AS
SELECT
  i.id AS inventory_item_id,
  COALESCE(SUM(
    CASE m.movement_type
      WHEN 'in' THEN m.quantity
      WHEN 'out' THEN -m.quantity
      WHEN 'adjustment' THEN m.quantity
      ELSE 0
    END
  ), 0)::int AS balance
FROM public.inventory_items i
LEFT JOIN public.stock_movements m ON m.inventory_item_id = i.id
GROUP BY i.id;
