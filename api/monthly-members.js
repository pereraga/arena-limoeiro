// Endpoint Oficial de Mensalistas - Arena Limoeiro
const SUPABASE_DB2_URL = process.env.SUPABASE_DB2_URL || 'https://aukrcnhuyultkjqsgvea.supabase.co';
const SUPABASE_DB2_KEY = process.env.SUPABASE_DB2_KEY || 'sb_publishable_fbvIo7C-gfP0pKRdvJcPIg_GfrizeAi';

export default async function handler(req, res) {
  if (res && typeof res.setHeader === 'function') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  }

  if (req.method === 'OPTIONS') {
    if (res && typeof res.status === 'function') return res.status(204).end();
    return new Response(null, { status: 204 });
  }

  try {
    const headersDB2 = {
      apikey: SUPABASE_DB2_KEY,
      Authorization: `Bearer ${SUPABASE_DB2_KEY}`,
      Accept: 'application/json'
    };

    const response = await fetch(`${SUPABASE_DB2_URL}/rest/v1/monthly_members?select=*&order=team_name.asc`, {
      headers: headersDB2,
      signal: AbortSignal.timeout(4000)
    });

    if (!response.ok) {
      throw new Error(`DB2 respondeu com status ${response.status}`);
    }

    const members = await response.json();
    const payload = {
      success: true,
      total: members.length,
      monthly_members: members,
      timestamp: new Date().toISOString()
    };

    if (res && typeof res.status === 'function') {
      return res.status(200).json(payload);
    }
    return new Response(JSON.stringify(payload), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    console.error('Erro em /api/monthly-members:', err);
    const errPayload = { success: false, error: err.message, monthly_members: [] };
    if (res && typeof res.status === 'function') {
      return res.status(500).json(errPayload);
    }
    return new Response(JSON.stringify(errPayload), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
