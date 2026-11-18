const fs = require('fs');
const filePath = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system/public/admin.html';
let html = fs.readFileSync(filePath, 'utf8');

const pStart = html.indexOf('window.purgeExpiredCloudBookings = async function() {');
const pEnd = html.indexOf('window.__lastPurgeExecutionDate = todayStr;', pStart);

if (pStart > 0 && pEnd > 0) {
  const currentChunk = html.slice(pStart, pEnd);

  const newChunk = `window.purgeExpiredCloudBookings = async function() {
    const cloudDbs = window.ARENA_CLOUD_DBS || window.cloudDbs;
    try {
      const todayStr = (typeof window.getSystemToday === 'function') ? window.getSystemToday() : '2026-11-18';
      const [ty, tm, td] = todayStr.split('-').map(Number);

      // REGRA OFICIAL DE RETENÇÃO ARENA LIMOEIRO:
      // Banco 1 (Histórico): retém exatamente 7 dias após a finalização do jogo (expurga <= hoje - 7 dias)
      const cutoffDb1Obj = new Date(ty, tm - 1, td - 7, 12, 0, 0);
      const cutoffDb1 = \`\${cutoffDb1Obj.getFullYear()}-\${String(cutoffDb1Obj.getMonth() + 1).padStart(2, '0')}-\${String(cutoffDb1Obj.getDate()).padStart(2, '0')}\`;

      // Banco 2 (Operacional / Nuvem Rápida): retém janela ativa de 4 dias para conferência diária (expurga <= hoje - 4 dias)
      const cutoffDb2Obj = new Date(ty, tm - 1, td - 4, 12, 0, 0);
      const cutoffDb2 = \`\${cutoffDb2Obj.getFullYear()}-\${String(cutoffDb2Obj.getMonth() + 1).padStart(2, '0')}-\${String(cutoffDb2Obj.getDate()).padStart(2, '0')}\`;

      console.log(\`[ArenaPurge] Hoje=\${todayStr} | Limite DB1 Histórico (7 dias): <= \${cutoffDb1} | Limite DB2 Operacional (4 dias): <= \${cutoffDb2}\`);

      // 1. Exclui do Banco 2 (Operacional Rápido) jogos <= cutoffDb2
      try {
        const delRes2 = await fetch(cloudDbs.db2Url + '/rest/v1/bookings?date=lte.' + cutoffDb2, {
          method: 'DELETE',
          headers: {
            apikey: cloudDbs.db2Key,
            Authorization: 'Bearer ' + cloudDbs.db2Key
          }
        });
        if (delRes2.ok) {
          console.log(\`[ArenaPurge] Sucesso no DB2: Jogos operacionais <= \${cutoffDb2} limpos com sucesso.\`);
        }
      } catch(e2) {
        console.warn('[ArenaPurge] Erro ao expurgar DB2:', e2);
      }

      // 2. Exclui do Banco 1 (Histórico Permanente): retém 7 dias e expurga os que passaram de 7 dias para poupar espaço
      try {
        const delRes1 = await fetch(cloudDbs.db1Url + '/rest/v1/bookings?date=lte.' + cutoffDb1, {
          method: 'DELETE',
          headers: {
            apikey: cloudDbs.db1Key,
            Authorization: 'Bearer ' + cloudDbs.db1Key
          }
        });
        if (delRes1.ok) {
          console.log(\`[ArenaPurge] Sucesso no DB1: Jogos de histórico finalizados há mais de 7 dias (<= \${cutoffDb1}) deletados permanentemente para liberar espaço.\`);
        }
      } catch(e1) {
        console.warn('[ArenaPurge] Erro ao expurgar DB1:', e1);
      }

      // 3. Higieniza estado operacional na memória do cliente
      if (window.adminGameState && Array.isArray(window.adminGameState.bookings)) {
        const initialCount = window.adminGameState.bookings.length;
        window.adminGameState.bookings = window.adminGameState.bookings.filter(b => {
          if (!b || !b.date) return false;
          return b.date > cutoffDb2;
        });
        const removed = initialCount - window.adminGameState.bookings.length;
        if (removed > 0) {
          console.log(\`[ArenaPurge] \${removed} reservas antigas removidas da memória local.\`);
        }
      }

      // 4. Salva o localStorage limpo (evita ressuscitação ao recarregar a página)
      try {
        if (window.adminGameState && window.adminGameState.bookings) {
          localStorage.setItem('arena_cached_cloud_bookings_v1', JSON.stringify(window.adminGameState.bookings));
        }
      } catch(eLocal) {}
      `;

  html = html.replace(currentChunk, newChunk);
  fs.writeFileSync(filePath, html, 'utf8');
  console.log('OK: Regra de 7 dias no DB1 implementada com sucesso em purgeExpiredCloudBookings!');
} else {
  console.error('ERRO: Não encontrou bloco de purgeExpiredCloudBookings');
}
