
DROP FUNCTION IF EXISTS public.track_order(text);

CREATE FUNCTION public.track_order(p_order_number text)
RETURNS TABLE(
  id uuid, order_number text, status text, total_amount numeric, total_items integer,
  pickup_date timestamp with time zone, delivery_date timestamp with time zone,
  created_at timestamp with time zone, priority text,
  service_name text, customer_name text
)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT
    o.id, o.order_number, o.status, o.total_amount, o.total_items,
    o.pickup_date, o.delivery_date, o.created_at, o.priority,
    s.name AS service_name,
    split_part(c.name, ' ', 1) AS customer_name
  FROM public.orders o
  LEFT JOIN public.services s ON s.id = o.service_id
  LEFT JOIN public.customers c ON c.id = o.customer_id
  WHERE upper(o.order_number) = upper(trim(p_order_number))
     OR upper(o.order_number) = upper('ORD-' || trim(p_order_number))
  LIMIT 1;
$function$;

CREATE POLICY "Only admins can insert roles"
ON public.user_roles
AS RESTRICTIVE
FOR INSERT
TO authenticated
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
