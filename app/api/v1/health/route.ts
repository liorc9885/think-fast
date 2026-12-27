import { NextRequest } from 'next/server';
import { json } from '@/lib/http';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import { preflight } from '@/lib/cors';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export function OPTIONS(req: NextRequest) {
  return preflight(req.headers.get('origin'));
}

// GET /api/v1/health — also runs a tiny database query, so it reports a paused or
// unreachable database. The daily cron in vercel.json calls it, which keeps a
// free-tier Supabase project from being paused for inactivity.
export async function GET(req: NextRequest) {
  const origin = req.headers.get('origin');
  const configured = Boolean(
    process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
  let database = false;
  if (configured) {
    const { error } = await getSupabaseAdmin()
      .from('player_progress')
      .select('player_id')
      .limit(1);
    database = !error;
  }
  return json(
    {
      ok: database,
      status: database ? 'ready' : 'database_unavailable',
      configured,
      time: new Date().toISOString(),
    },
    { status: database ? 200 : 503, origin },
  );
}
