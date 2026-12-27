-- transfer_coins is SECURITY DEFINER and was callable by anyone holding the
-- public anon key (/rest/v1/rpc/transfer_coins). The game never calls it, so
-- only the server (service_role) may execute it.
revoke execute on function public.transfer_coins(text, text, integer) from public, anon, authenticated;
grant execute on function public.transfer_coins(text, text, integer) to service_role;
