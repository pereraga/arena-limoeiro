// API Serverless Oficial de Keep-Alive / Heartbeat Proativo - Arena Limoeiro
// Mantém os 2 Bancos de Dados Supabase (DB1 e DB2) 100% acordados e ativos
// Acionado automaticamente pelo Vercel Cron às 3h da manhã 6x na semana (Segunda a Sábado)

const SUPABASE_DB1_URL = process.env.SUPABASE_DB1_URL || process.env.SUPABASE_URL || 'https://brmclyukjfijommbxhks.supabase.co';
const SUPABASE_DB1_KEY = process.env.SUPABASE_DB1_KEY || process.env.SUPABASE_ANON_KEY || 'sb_publishable__bNeBgn98phx-HCEAF1WLA_2L6XD-F7';

const SUPABASE_DB2_URL = process.env.SUPABASE_DB2_URL || 'https://aukrcnhuyultkjqsgvea.supabase.co';
const SUPABASE_DB2_KEY = process.env.SUPABASE_DB2_KEY || 'sb_publishable_fbvIo7C-gfP0pKRdvJcPIg_GfrizeAi';

async function pingDatabase(dbUrl, dbKey) {
  const start = Date.now();
  try {
    const cleanUrl = dbUrl.trim().replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');
    const endpoint = `${cleanUrl}/rest/v1/bookings?select=id&limit=1`;

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        'apikey': dbKey.trim(),
        'Authorization': `Bearer ${dbKey.trim()}`,
        'Accept': 'application/json',
        'Cache-Control': 'no-cache, no-store'
      },
      signal: AbortSignal.timeout(6000)
    });

    const elapsedMs = Date.now() - start;
    if (response.ok) {
      await response.text();
      return { ok: true, status: response.status, elapsedMs };
    }
    return { ok: false, status: response.status, elapsedMs };
  } catch (err) {
    return { ok: false, error: err.message, elapsedMs: Date.now() - start };
  }
}

export default async function handler(req, res) {
  if (res && typeof res.setHeader === 'function') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  }

  const [db1Result, db2Result] = await Promise.all([
    pingDatabase(SUPABASE_DB1_URL, SUPABASE_DB1_KEY),
    pingDatabase(SUPABASE_DB2_URL, SUPABASE_DB2_KEY)
  ]);

  const allHealthy = db1Result.ok || db2Result.ok;

  const payload = {
    success: allHealthy,
    action: 'keep-alive-heartbeat',
    schedule: '03:00 AM (America/Sao_Paulo / UTC-3, 6x por semana: Seg a Sáb)',
    timestamp: new Date().toISOString(),
    databases: {
      db1: { url: SUPABASE_DB1_URL, ...db1Result },
      db2: { url: SUPABASE_DB2_URL, ...db2Result }
    }
  };

  const statusCode = allHealthy ? 200 : 502;

  if (res && typeof res.status === 'function') {
    return res.status(statusCode).json(payload);
  }
  return new Response(JSON.stringify(payload), {
    status: statusCode,
    headers: { 'Content-Type': 'application/json' }
  });
}
