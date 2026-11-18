const fs = require('fs');
const filePath = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system/public/admin.html';
let html = fs.readFileSync(filePath, 'utf8');

// Patch 1: setupArenaRealtimeSync cloudDbs declaration
const p1 = html.indexOf('function setupArenaRealtimeSync() {');
if (p1 > 0) {
  const p2 = html.indexOf('const subscribeDb = (dbUrl, dbKey, channelName) => {', p1);
  if (p2 > 0 && (p2 - p1) < 250) {
    const chunk = html.slice(p1, p2);
    if (!chunk.includes('cloudDbs')) {
      const before = html.slice(0, p2);
      const after = html.slice(p2);
      html = before + 'const cloudDbs = window.ARENA_CLOUD_DBS;\r\n      ' + after;
      console.log('Patch 1: cloudDbs definido em setupArenaRealtimeSync');
    } else {
      console.log('Patch 1: cloudDbs ja definido');
    }
  }
}

// Patch 2: Realtime notification in bookings channel
const pBook = html.indexOf(".on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }");
if (pBook > 0) {
  const pBookEnd = html.indexOf("window.pullDataFromCloudDatabases();", pBook);
  if (pBookEnd > 0 && (pBookEnd - pBook) < 400) {
    const pClose = html.indexOf("})", pBookEnd);
    if (pClose > 0) {
      const originalHandler = html.slice(pBook, pClose + 2);
      const newHandler = `.on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, (payload) => {
              console.log('[Realtime ' + channelName + '] Alteração em bookings:', payload);
              window.__lastBookingsSig = null;
              window.__lastPullSuccessTs = 0;
              window.__pullInProgress = false;
              if (payload && payload.eventType === 'INSERT' && payload.new) {
                const b = payload.new;
                if (!String(b.id).startsWith('tombstone-')) {
                  if (typeof window.showArenaPopIt === 'function') {
                    window.showArenaPopIt({
                      title: '🔔 Novo Agendamento Recebido!',
                      message: (b.customer_name || 'Cliente') + ' reservou para ' + (b.date || '') + ' (' + (b.time || '') + ').',
                      duration: 15
                    });
                  }
                  try {
                    const ctx = new (window.AudioContext || window.webkitAudioContext)();
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
                    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.15);
                    gain.gain.setValueAtTime(0.3, ctx.currentTime);
                    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
                    osc.start();
                    osc.stop(ctx.currentTime + 0.4);
                  } catch(e){}
                }
              }
              if (typeof window.pullDataFromCloudDatabases === 'function') window.pullDataFromCloudDatabases();
            })`;
      html = html.replace(originalHandler, newHandler);
      console.log('Patch 2: Notificacao sonora e PopIt acopladas ao Realtime');
    }
  }
}

// Patch 3: Limpeza de arena_cached_cloud_bookings_v1 em applyNoShow
const targetExcl = "localStorage.setItem('arena_jogos_excluidos_v1', JSON.stringify(excluidosMap));";
if (html.includes(targetExcl)) {
  const replacementExcl = `localStorage.setItem('arena_jogos_excluidos_v1', JSON.stringify(excluidosMap));
      try {
        const cachedStr = localStorage.getItem('arena_cached_cloud_bookings_v1');
        if (cachedStr) {
          const cList = JSON.parse(cachedStr);
          if (Array.isArray(cList)) {
            const filtered = cList.filter(b => String(b.id) !== String(id) && String(b.id) !== String(rawMonthlyId));
            localStorage.setItem('arena_cached_cloud_bookings_v1', JSON.stringify(filtered));
          }
        }
      } catch(err){}`;
  html = html.replace(targetExcl, replacementExcl);
  console.log('Patch 3: Limpeza de cache local arena_cached_cloud_bookings_v1 em applyNoShow');
}

fs.writeFileSync(filePath, html, 'utf8');
console.log('Finalizado com sucesso!');
