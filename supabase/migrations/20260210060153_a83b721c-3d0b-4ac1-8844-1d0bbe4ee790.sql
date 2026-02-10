
-- Create pending_orders table for public order submissions awaiting staff approval
CREATE TABLE public.pending_orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  total_items INTEGER NOT NULL DEFAULT 0,
  total_amount NUMERIC NOT NULL DEFAULT 0,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by UUID,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  rejection_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.pending_orders ENABLE ROW LEVEL SECURITY;

-- Public can insert pending orders (no auth required)
CREATE POLICY "Anyone can submit pending orders"
  ON public.pending_orders
  FOR INSERT
  WITH CHECK (status = 'pending');

-- Staff can view all pending orders
CREATE POLICY "Staff can view pending orders"
  ON public.pending_orders
  FOR SELECT
  USING (is_staff_or_admin(auth.uid()));

-- Staff can update pending orders (approve/reject)
CREATE POLICY "Staff can update pending orders"
  ON public.pending_orders
  FOR UPDATE
  USING (is_staff_or_admin(auth.uid()));

-- Admins can delete pending orders
CREATE POLICY "Admins can delete pending orders"
  ON public.pending_orders
  FOR DELETE
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Trigger for updated_at
CREATE TRIGGER update_pending_orders_updated_at
  BEFORE UPDATE ON public.pending_orders
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- RPC: Submit a public order (callable without auth)
CREATE OR REPLACE FUNCTION public.submit_public_order(
  p_customer_name TEXT,
  p_customer_phone TEXT,
  p_customer_email TEXT DEFAULT NULL,
  p_items JSONB DEFAULT '[]'::jsonb,
  p_total_items INTEGER DEFAULT 0,
  p_total_amount NUMERIC DEFAULT 0,
  p_notes TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pending_id UUID;
BEGIN
  -- Validate inputs
  IF p_customer_name IS NULL OR trim(p_customer_name) = '' THEN
    RAISE EXCEPTION 'Customer name is required';
  END IF;
  IF p_customer_phone IS NULL OR trim(p_customer_phone) = '' THEN
    RAISE EXCEPTION 'Customer phone is required';
  END IF;
  IF p_total_amount <= 0 THEN
    RAISE EXCEPTION 'Invalid order amount';
  END IF;

  INSERT INTO public.pending_orders (
    customer_name, customer_phone, customer_email,
    items, total_items, total_amount, notes, status
  ) VALUES (
    trim(p_customer_name), trim(p_customer_phone), NULLIF(trim(COALESCE(p_customer_email, '')), ''),
    p_items, p_total_items, p_total_amount, NULLIF(trim(COALESCE(p_notes, '')), ''), 'pending'
  ) RETURNING id INTO v_pending_id;

  RETURN jsonb_build_object('pending_order_id', v_pending_id);
END;
$$;

-- RPC: Approve a pending order (staff only, moves to customers + orders)
CREATE OR REPLACE FUNCTION public.approve_pending_order(p_pending_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pending RECORD;
  v_customer_id UUID;
  v_order_number TEXT;
  v_order_id UUID;
  v_first_service_id UUID;
BEGIN
  -- Check caller is staff/admin
  IF NOT is_staff_or_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- Get the pending order
  SELECT * INTO v_pending FROM public.pending_orders WHERE id = p_pending_id AND status = 'pending';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Pending order not found or already processed';
  END IF;

  -- Upsert customer (match by phone)
  SELECT id INTO v_customer_id FROM public.customers WHERE phone = v_pending.customer_phone LIMIT 1;
  IF v_customer_id IS NULL THEN
    INSERT INTO public.customers (name, phone, email)
    VALUES (v_pending.customer_name, v_pending.customer_phone, v_pending.customer_email)
    RETURNING id INTO v_customer_id;
  END IF;

  -- Extract first service_id from items
  SELECT (elem->>'service_id')::UUID INTO v_first_service_id
  FROM jsonb_array_elements(v_pending.items) AS elem
  LIMIT 1;

  -- Generate order number
  v_order_number := 'ORD-' || upper(substring(gen_random_uuid()::text, 1, 8));

  -- Create the actual order
  INSERT INTO public.orders (
    order_number, customer_id, service_id, items,
    total_items, total_amount, notes, status, priority
  ) VALUES (
    v_order_number, v_customer_id, v_first_service_id, v_pending.items,
    v_pending.total_items, v_pending.total_amount, v_pending.notes, 'pending', 'normal'
  ) RETURNING id INTO v_order_id;

  -- Mark pending order as approved
  UPDATE public.pending_orders
  SET status = 'approved', reviewed_by = auth.uid(), reviewed_at = now()
  WHERE id = p_pending_id;

  RETURN jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'customer_id', v_customer_id
  );
END;
$$;

-- RPC: Reject a pending order (staff only)
CREATE OR REPLACE FUNCTION public.reject_pending_order(p_pending_id UUID, p_reason TEXT DEFAULT NULL)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_staff_or_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  UPDATE public.pending_orders
  SET status = 'rejected',
      reviewed_by = auth.uid(),
      reviewed_at = now(),
      rejection_reason = NULLIF(trim(COALESCE(p_reason, '')), '')
  WHERE id = p_pending_id AND status = 'pending';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Pending order not found or already processed';
  END IF;
END;
$$;
