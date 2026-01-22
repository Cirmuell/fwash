-- Enable realtime for orders table so dashboard updates automatically
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;