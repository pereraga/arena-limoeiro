const EVOLUTION_API_URL = process.env.EVOLUTION_API_URL || 'https://evolution-api-latest-4n78.onrender.com';
const EVOLUTION_API_KEY = process.env.EVOLUTION_API_KEY || 'ArenaLimoeiro2026Sec';
const EVOLUTION_INSTANCE = process.env.EVOLUTION_INSTANCE || 'arena-limoeiro';

export default async function handler(req, res) {
  if (res && typeof res.setHeader === 'function') {
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, apikey');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  }

  if (req.method === 'OPTIONS') {
    if (res && typeof res.status === 'function') return res.status(200).end();
    return new Response(null, { status: 200 });
  }

  try {
    // Timeout ágil de 4 segundos para evitar travamento da Vercel se o Render estiver em cold-start
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4000);

    const response = await fetch(`${EVOLUTION_API_URL}/instance/connectionState/${EVOLUTION_INSTANCE}`, {
      headers: { 'apikey': EVOLUTION_API_KEY },
      signal: ctrl.signal
    });
    clearTimeout(timer);

    if (response.ok) {
      const data = await response.json();
      if (res && typeof res.status === 'function') {
        return res.status(200).json(data);
      }
      return new Response(JSON.stringify(data), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }

    // Se o serviço do Render retornar erro, devolve status graceful
    const fallback = { state: 'connecting', status: 'connecting', message: 'Serviço WhatsApp reconectando...', timestamp: Date.now() };
    if (res && typeof res.status === 'function') {
      return res.status(200).json(fallback);
    }
    return new Response(JSON.stringify(fallback), { status: 200, headers: { 'Content-Type': 'application/json' } });
  } catch (error) {
    // Retorno gracioso instantâneo em caso de timeout para a interface não congelar
    const safeErrorState = {
      state: 'connecting',
      status: 'connecting',
      warning: 'Instância WhatsApp inicializando (cold-start)',
      timestamp: Date.now()
    };
    if (res && typeof res.status === 'function') {
      return res.status(200).json(safeErrorState);
    }
    return new Response(JSON.stringify(safeErrorState), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }
}
