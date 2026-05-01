ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_status_check;

UPDATE public.orders SET status = 'processing' WHERE status IN ('washing', 'drying', 'folding');
UPDATE public.orders SET status = 'claimed' WHERE status = 'delivered';

ALTER TABLE public.orders
  ADD CONSTRAINT orders_status_check
  CHECK (status IN ('pending', 'processing', 'ready', 'claimed'));