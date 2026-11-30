// Endpoint Oficial de Informações Cadastrais - Arena Limoeiro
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

  const payload = {
    status: 'online',
    version: '2.0-cloud',
    arena: {
      name: 'Arena Limoeiro',
      tagline: 'Complexo Poliesportivo e Lazer',
      address: 'Av. Principal, 1200 - Centro Esportivo - Limoeiro / PE',
      opening_hours: '06:00 às 23:00 (Segunda a Domingo)',
      capacity: '6 Quadras Poliesportivas e Society',
      system: 'Arena Limoeiro Cloud Engine v2.0',
      connected_dbs: ['Supabase DB1', 'Supabase DB2', 'GitHub Cloud Gist']
    },
    categories: [
      { id: 'all', name: 'Todos os Espaços' },
      { id: 'society', name: 'Futebol Society' },
      { id: 'futsal', name: 'Futsal' },
      { id: 'sand', name: 'Areia / Futevôlei' },
      { id: 'tennis', name: 'Beach Tennis' }
    ],
    timestamp: new Date().toISOString()
  };

  if (res && typeof res.status === 'function') {
    return res.status(200).json(payload);
  }
  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}
