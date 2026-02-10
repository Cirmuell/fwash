
-- Create trigger function to auto-create notification when a pending order is submitted
CREATE OR REPLACE FUNCTION public.notify_pending_order()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.notifications (type, message, status)
  VALUES (
    'order',
    'New order from ' || NEW.customer_name || ' — ₦' || NEW.total_amount::TEXT || ' (' || NEW.total_items || ' items)',
    'sent'
  );
  RETURN NEW;
END;
$$;

-- Trigger on pending_orders insert
CREATE TRIGGER on_pending_order_created
  AFTER INSERT ON public.pending_orders
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_pending_order();
