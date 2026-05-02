
CREATE OR REPLACE FUNCTION public.track_order(p_order_number text)
RETURNS TABLE (
  id uuid,
  order_number text,
  status text,
  total_amount numeric,
  total_items integer,
  pickup_date timestamptz,
  delivery_date timestamptz,
  created_at timestamptz,
  priority text,
  service_name text,
  customer_name text,
  customer_phone text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    o.id, o.order_number, o.status, o.total_amount, o.total_items,
    o.pickup_date, o.delivery_date, o.created_at, o.priority,
    s.name AS service_name,
    c.name AS customer_name,
    c.phone AS customer_phone
  FROM public.orders o
  LEFT JOIN public.services s ON s.id = o.service_id
  LEFT JOIN public.customers c ON c.id = o.customer_id
  WHERE upper(o.order_number) = upper(trim(p_order_number))
     OR upper(o.order_number) = upper('ORD-' || trim(p_order_number))
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.track_order(text) TO anon, authenticated;
