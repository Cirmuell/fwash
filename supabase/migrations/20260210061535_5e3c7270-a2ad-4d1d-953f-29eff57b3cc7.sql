
CREATE OR REPLACE FUNCTION public.submit_public_order(
  p_customer_name text,
  p_customer_phone text,
  p_customer_email text DEFAULT NULL,
  p_items jsonb DEFAULT '[]'::jsonb,
  p_total_items integer DEFAULT 0,
  p_total_amount numeric DEFAULT 0,
  p_notes text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_pending_id UUID;
  v_item JSONB;
  v_quantity INTEGER;
  v_service_id UUID;
  v_service_price NUMERIC;
  v_service_name TEXT;
  v_calculated_total NUMERIC := 0;
  v_calculated_items INTEGER := 0;
  v_validated_items JSONB := '[]'::jsonb;
BEGIN
  -- Validate customer name
  IF p_customer_name IS NULL OR length(trim(p_customer_name)) = 0 THEN
    RAISE EXCEPTION 'Customer name is required';
  END IF;
  IF length(trim(p_customer_name)) > 200 THEN
    RAISE EXCEPTION 'Customer name is too long';
  END IF;

  -- Validate customer phone
  IF p_customer_phone IS NULL OR length(trim(p_customer_phone)) = 0 THEN
    RAISE EXCEPTION 'Customer phone is required';
  END IF;
  IF length(trim(p_customer_phone)) > 20 THEN
    RAISE EXCEPTION 'Customer phone is too long';
  END IF;

  -- Validate email length if provided
  IF p_customer_email IS NOT NULL AND length(trim(p_customer_email)) > 255 THEN
    RAISE EXCEPTION 'Customer email is too long';
  END IF;

  -- Validate notes length if provided
  IF p_notes IS NOT NULL AND length(trim(p_notes)) > 500 THEN
    RAISE EXCEPTION 'Notes are too long';
  END IF;

  -- Validate items array is not empty
  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'At least one item is required';
  END IF;

  -- Validate max 20 distinct items
  IF jsonb_array_length(p_items) > 20 THEN
    RAISE EXCEPTION 'Too many items in order';
  END IF;

  -- Validate each item and recalculate prices from actual service data
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    -- Validate required fields exist
    IF v_item->>'service_id' IS NULL OR v_item->>'quantity' IS NULL THEN
      RAISE EXCEPTION 'Each item must have service_id and quantity';
    END IF;

    -- Parse and validate quantity
    v_quantity := (v_item->>'quantity')::INTEGER;
    IF v_quantity < 1 OR v_quantity > 100 THEN
      RAISE EXCEPTION 'Quantity must be between 1 and 100';
    END IF;

    -- Look up actual service price (must be active)
    v_service_id := (v_item->>'service_id')::UUID;
    SELECT price, name INTO v_service_price, v_service_name
    FROM public.services
    WHERE id = v_service_id AND is_active = true;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Service not found or inactive: %', v_service_id;
    END IF;

    -- Build validated item with server-side prices
    v_validated_items := v_validated_items || jsonb_build_array(jsonb_build_object(
      'service_id', v_service_id,
      'service_name', v_service_name,
      'quantity', v_quantity,
      'price', v_service_price,
      'subtotal', v_service_price * v_quantity
    ));

    v_calculated_total := v_calculated_total + (v_service_price * v_quantity);
    v_calculated_items := v_calculated_items + v_quantity;
  END LOOP;

  -- Use server-calculated values, ignore client-supplied totals
  INSERT INTO public.pending_orders (
    customer_name, customer_phone, customer_email,
    items, total_items, total_amount, notes, status
  ) VALUES (
    trim(p_customer_name), trim(p_customer_phone),
    NULLIF(trim(COALESCE(p_customer_email, '')), ''),
    v_validated_items, v_calculated_items, v_calculated_total,
    NULLIF(trim(COALESCE(p_notes, '')), ''), 'pending'
  ) RETURNING id INTO v_pending_id;

  RETURN jsonb_build_object('pending_order_id', v_pending_id);
END;
$$;
