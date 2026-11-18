const fs = require('fs');
const path = require('path');

// 1. ATUALIZAR public/index.html
console.log('1. Atualizando public/index.html...');
let idx = fs.readFileSync('public/index.html', 'utf8');

// A) Melhora o setupClientRealtimeSync para escutar DB1 e DB2 em paralelo e disparar renderTimes
const oldRealtimeIdx = `  function setupClientRealtimeSync() {
    if (window.supabase && typeof window.supabase.createClient === 'function' && window.ARENA_CLOUD_DBS) {
      try {
        const client = _sbClient || window.supabase.createClient(window.ARENA_CLOUD_DBS.db2Url, window.ARENA_CLOUD_DBS.db2Key);
        const channel = client.channel('arena_client_realtime');
        channel
          .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, (payload) => {
            console.log('[Client Realtime] Atualização em tempo real recebida:', payload);
            if (typeof loadBookingsFromDatabase === 'function') {
              loadBookingsFromDatabase();
            }
          })
          .subscribe();
      } catch(e) {
        console.warn('[Client Realtime] Aviso ao iniciar:', e);
      }
    }
  }
  setupClientRealtimeSync();`;

const newRealtimeIdx = `  function setupClientRealtimeSync() {
    if (window.supabase && typeof window.supabase.createClient === 'function' && window.ARENA_CLOUD_DBS) {
      const subscribeChannel = (dbUrl, dbKey, chName) => {
        try {
          const client = window.supabase.createClient(dbUrl, dbKey);
          const channel = client.channel(chName);
          channel
            .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, (payload) => {
              console.log('[Client Realtime ' + chName + '] Alteração em bookings:', payload);
              if (typeof renderTimes === 'function') {
                renderTimes();
              } else if (typeof loadBookingsFromDatabase === 'function') {
                loadBookingsFromDatabase();
              }
            })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'monthly_members' }, (payload) => {
              console.log('[Client Realtime ' + chName + '] Alteração em monthly_members:', payload);
              if (typeof renderTimes === 'function') {
                renderTimes();
              } else if (typeof loadBookingsFromDatabase === 'function') {
                loadBookingsFromDatabase();
              }
            })
            .subscribe();
          return channel;
        } catch(e) {
          console.warn('[Client Realtime ' + chName + '] Aviso:', e);
          return null;
        }
      };

      window.__clientRealtimeCh2 = subscribeChannel(window.ARENA_CLOUD_DBS.db2Url, window.ARENA_CLOUD_DBS.db2Key, 'arena_client_rt_db2');
      window.__clientRealtimeCh1 = subscribeChannel(window.ARENA_CLOUD_DBS.db1Url, window.ARENA_CLOUD_DBS.db1Key, 'arena_client_rt_db1');
    }

    // BroadcastChannel cross-tab instantâneo (< 1ms)
    try {
      const bc = new BroadcastChannel('arena_limoeiro_sync');
      bc.onmessage = function(ev) {
        if (ev && ev.data && (ev.data.type === 'new_booking' || ev.data.type === 'booking_cancelled' || ev.data.type === 'game_updated')) {
          console.log('[Broadcast] Atualização local recebida:', ev.data);
          if (typeof renderTimes === 'function') renderTimes();
        }
      };
    } catch(e) {}
  }
  setupClientRealtimeSync();`;

if (idx.includes(oldRealtimeIdx)) {
  idx = idx.replace(oldRealtimeIdx, newRealtimeIdx);
  console.log('  -> setupClientRealtimeSync atualizado com sucesso em public/index.html');
} else {
  console.warn('  -> oldRealtimeIdx não encontrado em public/index.html');
}

// B) Disparo de BroadcastChannel ao finalizar agendamento em public/index.html
const oldPostBooking = `        await Promise.allSettled([
          writeDb(window.ARENA_CLOUD_DBS.db2Url, window.ARENA_CLOUD_DBS.db2Key),
          writeDb(window.ARENA_CLOUD_DBS.db1Url, window.ARENA_CLOUD_DBS.db1Key)
        ]);
      } catch (errBooking) {
        console.warn('Erro ao registrar agendamento:', errBooking);
      }`;

const newPostBooking = `        await Promise.allSettled([
          writeDb(window.ARENA_CLOUD_DBS.db2Url, window.ARENA_CLOUD_DBS.db2Key),
          writeDb(window.ARENA_CLOUD_DBS.db1Url, window.ARENA_CLOUD_DBS.db1Key)
        ]);

        // Disparo BroadcastChannel instantâneo para todas as abas abertas no navegador
        try {
          const bc = new BroadcastChannel('arena_limoeiro_sync');
          bc.postMessage({ type: 'new_booking', booking: bookingPayload });
        } catch(e) {}
      } catch (errBooking) {
        console.warn('Erro ao registrar agendamento:', errBooking);
      }`;

if (idx.includes(oldPostBooking)) {
  idx = idx.replace(oldPostBooking, newPostBooking);
  console.log('  -> BroadcastChannel adicionado no salvamento de agendamento em public/index.html');
} else {
  console.warn('  -> oldPostBooking não encontrado em public/index.html');
}

fs.writeFileSync('public/index.html', idx, 'utf8');

// 2. ATUALIZAR api/sync.js
console.log('\n2. Atualizando api/sync.js...');
let sync = fs.readFileSync('api/sync.js', 'utf8');

const oldSyncPost = `    // 2. POST: Sincronização ou ações de escrita
    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
      const { action, payload } = body;

      // Executa escrita imediata e simultânea nos dois Bancos de Dados Supabase (DB1 e DB2)
      if (payload && action) {
        await dualWriteToSupabase(action, payload);
      }`;

const newSyncPost = `    // 2. POST: Sincronização ou ações de escrita
    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
      const { action, payload } = body;

      // Invalida cache de memória para leituras GET subsequentes virem 100% atualizadas
      memoryCache = null;
      lastFetchTime = 0;

      // Executa escrita imediata e simultânea nos dois Bancos de Dados Supabase (DB1 e DB2)
      if (payload && action) {
        await dualWriteToSupabase(action, payload);
      }`;

if (sync.includes(oldSyncPost)) {
  sync = sync.replace(oldSyncPost, newSyncPost);
  fs.writeFileSync('api/sync.js', sync, 'utf8');
  console.log('  -> Invalidação de cache aplicada com sucesso em api/sync.js');
} else {
  console.warn('  -> oldSyncPost não encontrado em api/sync.js');
}

// 3. ATUALIZAR public/admin.html
console.log('\n3. Atualizando public/admin.html...');
let adm = fs.readFileSync('public/admin.html', 'utf8');

// A) Ajuste no BroadcastChannel listener para limpar cache de matches
const oldBcAdm = `      if (ev && ev.data && ev.data.type === 'new_booking') {
        const b = ev.data.booking;
        if (!window.adminGameState.bookings.some(x => x.id === b.id)) {
          window.adminGameState.bookings.unshift(b);
          renderMovementMatches();
          renderCadastrosBookingsList();
        }
      }`;

const newBcAdm = `      if (ev && ev.data && ev.data.type === 'new_booking') {
        const b = ev.data.booking;
        if (!window.adminGameState.bookings.some(x => x.id === b.id)) {
          window.adminGameState.bookings.unshift(b);
          if (window.__matchesCacheByDate) window.__matchesCacheByDate.clear();
          renderMovementMatches();
          renderCadastrosBookingsList();
          if (typeof window.updateMovementCalendarStrip === 'function') window.updateMovementCalendarStrip();
        }
      }`;

if (adm.includes(oldBcAdm)) {
  adm = adm.replace(oldBcAdm, newBcAdm);
  console.log('  -> BroadcastChannel listener atualizado em public/admin.html');
}

// B) Ajuste nas colunas e texto de status para não cortar "(Início às 13:30)"
const oldCols = `          <!-- Bloco 2: Informações do Cliente, Progresso e Status -->
          <div class="lg:col-span-5 min-w-0 flex flex-col justify-between space-y-2 sm:space-y-3">`;

const newCols = `          <!-- Bloco 2: Informações do Cliente, Progresso e Status -->
          <div class="lg:col-span-6 min-w-0 flex flex-col justify-between space-y-2 sm:space-y-3">`;

if (adm.includes(oldCols)) {
  adm = adm.replace(oldCols, newCols);
  console.log('  -> Bloco 2 ajustado para lg:col-span-6 em public/admin.html');
}

const oldBloco3Cols = `          <!-- Bloco 3: Botões de Ação -->
          <div class="lg:col-span-4 min-w-0 flex items-center justify-end gap-2 pt-1 sm:pt-0">`;

const newBloco3Cols = `          <!-- Bloco 3: Botões de Ação -->
          <div class="lg:col-span-3 min-w-0 flex items-center justify-end gap-2 pt-1 sm:pt-0">`;

if (adm.includes(oldBloco3Cols)) {
  adm = adm.replace(oldBloco3Cols, newBloco3Cols);
  console.log('  -> Bloco 3 ajustado para lg:col-span-3 em public/admin.html');
}

// C) Remover truncate excessivo na linha de status
const oldStatusLine = `<div class="text-[11px] sm:text-xs font-semibold text-slate-700 flex items-center gap-1.5 sm:gap-2 truncate">
                Status:
                <span class="inline-flex items-center gap-1 sm:gap-1.5 font-semibold truncate \${statusInlineTextColor}">
                  <span class="\${statusInlineDot}"></span> \${statusInlineText}
                </span>
              </div>`;

const newStatusLine = `<div class="text-[11px] sm:text-xs font-semibold text-slate-700 flex items-center gap-1.5 sm:gap-2 min-w-0">
                <span>Status:</span>
                <span class="inline-flex items-center gap-1 sm:gap-1.5 font-semibold \${statusInlineTextColor} truncate">
                  <span class="\${statusInlineDot}"></span> \${statusInlineText}
                </span>
              </div>`;

if (adm.includes(oldStatusLine)) {
  adm = adm.replace(oldStatusLine, newStatusLine);
  console.log('  -> Linha de status refinada sem corte de horário em public/admin.html');
}

fs.writeFileSync('public/admin.html', adm, 'utf8');

console.log('\n🎉 Patch de sincronização avulso concluído com sucesso!');
