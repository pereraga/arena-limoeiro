// Endpoint Oficial de Grade de Horários e Ocupação - Arena Limoeiro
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
    const today = new Date().toISOString().split('T')[0];
    const url = new URL(req.url, 'http://localhost');
    const targetDate = url.searchParams.get('date') || today;

    const headersDB2 = {
      apikey: SUPABASE_DB2_KEY,
      Authorization: `Bearer ${SUPABASE_DB2_KEY}`,
      Accept: 'application/json'
    };

    const pBookings = fetch(`${SUPABASE_DB2_URL}/rest/v1/bookings?date=eq.${targetDate}&select=*`, {
      headers: headersDB2,
      signal: AbortSignal.timeout(3500)
    }).then(r => r.ok ? r.json() : []).catch(() => []);

    const pCourts = fetch(`${SUPABASE_DB2_URL}/rest/v1/courts?select=*&order=order_index.asc`, {
      headers: headersDB2,
      signal: AbortSignal.timeout(3500)
    }).then(r => r.ok ? r.json() : []).catch(() => []);

    const [bookings, courts] = await Promise.all([pBookings, pCourts]);

    const occupancyByCourt = (courts || []).map(court => {
      const courtBookings = (bookings || []).filter(b => b.court_id === court.id || b.court_name === court.name);
      return {
        court_id: court.id,
        court_name: court.name,
        sport: court.sport,
        total_slots_booked: courtBookings.length,
        bookings: courtBookings.map(b => ({
          id: b.id,
          time: b.time || (b.start_time + ' às ' + b.end_time),
          customer_name: b.customer_name,
          status: b.status,
          total_price: b.total_price
        }))
      };
    });

    const payload = {
      success: true,
      date: targetDate,
      total_courts: courts.length,
      occupancy: occupancyByCourt,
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
    console.error('Erro em /api/schedule:', err);
    const errPayload = { success: false, error: err.message, occupancy: [] };
    if (res && typeof res.status === 'function') {
      return res.status(500).json(errPayload);
    }
    return new Response(JSON.stringify(errPayload), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
