const fs = require('fs');
const filePath = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system/public/admin.html';
let html = fs.readFileSync(filePath, 'utf8');

const pStart = html.indexOf(".on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }");
const pEnd = html.indexOf(".on('postgres_changes', { event: '*', schema: 'public', table: 'monthly_members' }", pStart);

if (pStart > 0 && pEnd > 0) {
  const currentChunk = html.slice(pStart, pEnd);

  const enhancedHandler = `.on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, (payload) => {
              console.log('[Realtime ' + channelName + '] Alteração em bookings:', payload);
              window.__lastBookingsSig = null;
              window.__lastPullSuccessTs = 0;
              window.__pullInProgress = false;

              if (payload) {
                // A) TRATAMENTO DE INSERÇÃO DE NOVO AGENDAMENTO
                if (payload.eventType === 'INSERT' && payload.new) {
                  const b = payload.new;
                  const isTombstone = String(b.id).startsWith('tombstone-') || (b.observation && b.observation.startsWith('TOMBSTONE:::'));
                  
                  if (!isTombstone) {
                    // 1. Notificação sonora e Pop-it visual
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

                    // 2. Injeção direta no estado local na hora (reatividade instantânea)
                    if (!Array.isArray(window.adminGameState.bookings)) window.adminGameState.bookings = [];
                    const exists = window.adminGameState.bookings.some(x => String(x.id) === String(b.id));
                    if (!exists) {
                      window.adminGameState.bookings.unshift(b);
                    }

                    // 3. Atualiza cache persistido
                    try {
                      localStorage.setItem('arena_cached_cloud_bookings_v1', JSON.stringify(window.adminGameState.bookings));
                    } catch(e) {}
                  } else {
                    // É um marcador de exclusão (Tombstone): remove imediatamente do estado local
                    let delTargetId = String(b.id).replace('tombstone-', '');
                    try {
                      if (b.observation && b.observation.startsWith('TOMBSTONE:::')) {
                        const parsed = JSON.parse(b.observation.slice(b.observation.startsWith('TOMBSTONE:::member:::') ? 21 : 12));
                        if (parsed && parsed.deletedId) delTargetId = String(parsed.deletedId);
                      }
                    } catch(e){}
                    if (window.__arenaCloudTombstones) window.__arenaCloudTombstones.add(delTargetId);
                    window.adminGameState.bookings = (window.adminGameState.bookings || []).filter(x => String(x.id) !== delTargetId && String(x.id) !== String(b.id));
                    try {
                      localStorage.setItem('arena_cached_cloud_bookings_v1', JSON.stringify(window.adminGameState.bookings));
                    } catch(e) {}
                  }
                }
                // B) TRATAMENTO DE ATUALIZAÇÃO (UPDATE)
                else if (payload.eventType === 'UPDATE' && payload.new) {
                  const upd = payload.new;
                  if (!Array.isArray(window.adminGameState.bookings)) window.adminGameState.bookings = [];
                  const idx = window.adminGameState.bookings.findIndex(x => String(x.id) === String(upd.id));
                  if (idx >= 0) {
                    window.adminGameState.bookings[idx] = upd;
                  } else {
                    window.adminGameState.bookings.unshift(upd);
                  }
                }
                // C) TRATAMENTO DE DELEÇÃO (DELETE)
                else if (payload.eventType === 'DELETE' && payload.old) {
                  const delId = String(payload.old.id);
                  window.adminGameState.bookings = (window.adminGameState.bookings || []).filter(x => String(x.id) !== delId);
                }

                // 4. ATUALIZAÇÃO IMEDIATA DA TELA (KPIs, Jogos Agendados, Faturamento Previsto e Grade de Partidas)
                if (window.__matchesCacheByDate) window.__matchesCacheByDate.clear();
                if (typeof window.renderMovementMatches === 'function') window.renderMovementMatches();
                if (typeof window.updateMovementCalendarStrip === 'function') window.updateMovementCalendarStrip();
                if (typeof window.renderCadastrosBookingsList === 'function') window.renderCadastrosBookingsList();
              }

              // 5. Confirmação e sincronização secundária completa em segundo plano
              if (typeof window.pullDataFromCloudDatabases === 'function') {
                window.pullDataFromCloudDatabases();
              }
            })
            `;

  html = html.replace(currentChunk, enhancedHandler);
  fs.writeFileSync(filePath, html, 'utf8');
  console.log('OK: Handler de Realtime em bookings otimizado com atualização reativa instantânea dos KPIs e tela!');
} else {
  console.error('ERRO: Não encontrou chunk de postgres_changes em bookings');
}
