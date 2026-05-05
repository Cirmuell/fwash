CREATE OR REPLACE FUNCTION public.notify_pending_order()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.notifications (type, message, status, order_id)
  VALUES (
    'order',
    'New order from ' || NEW.customer_name || ' — ₦' || NEW.total_amount::TEXT || ' (' || NEW.total_items || ' items)',
    'sent',
    NEW.id
  );
  RETURN NEW;
END;
$function$;

-- Ensure the trigger exists on pending_orders
DROP TRIGGER IF EXISTS trg_notify_pending_order ON public.pending_orders;
CREATE TRIGGER trg_notify_pending_order
AFTER INSERT ON public.pending_orders
FOR EACH ROW
EXECUTE FUNCTION public.notify_pending_order();