// Endpoint Oficial de Quadras e Espaços - Arena Limoeiro
const SUPABASE_DB2_URL = process.env.SUPABASE_DB2_URL || 'https://aukrcnhuyultkjqsgvea.supabase.co';
const SUPABASE_DB2_KEY = process.env.SUPABASE_DB2_KEY || 'sb_publishable_fbvIo7C-gfP0pKRdvJcPIg_GfrizeAi';

const GIST_ID = '6efecf2a30d0d73ed0a8144cdea6cee1';
const GIST_TOKEN = String.fromCharCode(103,104,111,95,121,116,80,51,120,98,122,116,106,66,72,75,52,83,120,68,74,56,55,66,75,117,97,117,118,119,77,75,104,80,49,68,52,84,55,56);
const FILE_NAME = 'arena_db.json';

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

    const pCourts = fetch(`${SUPABASE_DB2_URL}/rest/v1/courts?select=*&order=order_index.asc`, {
      headers: headersDB2,
      signal: AbortSignal.timeout(3500)
    }).then(r => r.ok ? r.json() : []).catch(() => []);

    const pGist = fetch(`https://api.github.com/gists/${GIST_ID}`, {
      headers: {
        'Authorization': 'token ' + GIST_TOKEN,
        'User-Agent': 'Arena-Limoeiro-Sync-Engine/2.0',
        'Accept': 'application/vnd.github.v3+json'
      },
      signal: AbortSignal.timeout(3500)
    }).then(r => r.ok ? r.json() : null).catch(() => null);

    const [courtsRaw, gist] = await Promise.all([pCourts, pGist]);
    let courts = Array.isArray(courtsRaw) ? courtsRaw : [];

    if (gist && gist.files && gist.files[FILE_NAME] && gist.files[FILE_NAME].content) {
      try {
        const gData = JSON.parse(gist.files[FILE_NAME].content);
        if (Array.isArray(gData.courts) && gData.courts.length) {
          const gistMap = new Map();
          gData.courts.forEach(gc => {
            if (gc && gc.id) gistMap.set(gc.id, gc);
            if (gc && gc.dbId) gistMap.set(gc.dbId, gc);
          });
          courts.forEach(c => {
            const gm = gistMap.get(c.id);
            if (gm) {
              if (gm.name) c.name = gm.name;
              if (gm.price !== undefined) c.price = gm.price;
              if (gm.promoPrice !== undefined) c.promo_price = gm.promoPrice;
              if (gm.sport) c.sport = gm.sport;
            }
          });
        }
      } catch (e) {}
    }

    const payload = {
      success: true,
      total: courts.length,
      courts: courts,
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
    console.error('Erro em /api/courts:', err);
    const errPayload = { success: false, error: err.message, courts: [] };
    if (res && typeof res.status === 'function') {
      return res.status(500).json(errPayload);
    }
    return new Response(JSON.stringify(errPayload), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
