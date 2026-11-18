const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '..', 'public', 'index.html');
let indexHtml = fs.readFileSync(indexPath, 'utf8');

// 1. Update Init with Dual-Cloud config and setupClientRealtimeSync
const oldInitTarget = `  window.SUPABASE_URL = 'https://aukrcnhuyultkjqsgvea.supabase.co';
  window.SUPABASE_ANON_KEY = 'sb_publishable_fbvIo7C-gfP0pKRdvJcPIg_GfrizeAi';

  let _sbClient = null;
  try {
    if (window.supabase) {
      _sbClient = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
    }
  } catch(e) {
    console.warn('Supabase offline ou bloqueado:', e);
  }`;

const newInitReplacement = `  window.ARENA_CLOUD_DBS = {
    db1Url: 'https://brmclyukjfijommbxhks.supabase.co',
    db1Key: 'sb_publishable__bNeBgn98phx-HCEAF1WLA_2L6XD-F7',
    db2Url: 'https://aukrcnhuyultkjqsgvea.supabase.co',
    db2Key: 'sb_publishable_fbvIo7C-gfP0pKRdvJcPIg_GfrizeAi',
    syncEndpoint: '/api/sync'
  };
  window.SUPABASE_URL = window.ARENA_CLOUD_DBS.db2Url;
  window.SUPABASE_ANON_KEY = window.ARENA_CLOUD_DBS.db2Key;

  let _sbClient = null;
  try {
    if (window.supabase) {
      _sbClient = window.supabase.createClient(window.ARENA_CLOUD_DBS.db2Url, window.ARENA_CLOUD_DBS.db2Key);
    }
  } catch(e) {
    console.warn('Supabase offline ou bloqueado:', e);
  }

  function setupClientRealtimeSync() {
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

const oldInitCRLF = oldInitTarget.replace(/\n/g, '\r\n');
if (indexHtml.includes(oldInitCRLF)) {
  indexHtml = indexHtml.replace(oldInitCRLF, newInitReplacement.replace(/\n/g, '\r\n'));
  console.log('Updated Init in index.html (CRLF)');
} else if (indexHtml.includes(oldInitTarget)) {
  indexHtml = indexHtml.replace(oldInitTarget, newInitReplacement);
  console.log('Updated Init in index.html (LF)');
} else {
  console.error('Could not find oldInitTarget in index.html!');
  process.exit(1);
}

// 2. Update Booking Submission with Dual-Write + /api/sync
const oldSaveTarget = `      // 2. SALVAR O AGENDAMENTO NO SUPABASE (tabela bookings)
      const bookingId = 'ARENA-' + Math.floor(1000 + Math.random() * 9000);
      const bookingPayload = {
        id: bookingId,
        court_id: courtId,
        customer_name: name,
        customer_phone: phoneDigits,
        date: dateVal,
        start_time: selectedTime,
        end_time: selectedEndTime,
        time: selectedTime + ' às ' + selectedEndTime,
        total_price: price,
        status: 'confirmed',
        booking_type: 'avulso',
        payment_method: 'balcao',
        observation: courtName + ' | Titular: ' + name + (cpfDigits ? ' (CPF: ' + formatCpf(cpfDigits) + ')' : '')
      };

      try {
        if (_sbClient) {
          await _sbClient.from('bookings').insert([bookingPayload]);
        } else {
          await fetch('https://aukrcnhuyultkjqsgvea.supabase.co/rest/v1/bookings', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'apikey': 'sb_publishable_fbvIo7C-gfP0pKRdvJcPIg_GfrizeAi',
              'Authorization': 'Bearer sb_publishable_fbvIo7C-gfP0pKRdvJcPIg_GfrizeAi',
              'Prefer': 'return=representation'
            },
            body: JSON.stringify(bookingPayload)
          });
        }
      } catch (errBooking) {
        console.warn('Erro ao registrar agendamento:', errBooking);
      }`;

const newSaveReplacement = `      // 2. SALVAR O AGENDAMENTO NO SUPABASE (DUAL-WRITE DB1 + DB2 + /api/sync)
      const bookingId = 'ARENA-' + Date.now().toString().slice(-6) + Math.floor(10 + Math.random() * 90);
      const bookingPayload = {
        id: bookingId,
        court_id: courtId,
        customer_name: name,
        customer_phone: phoneDigits,
        date: dateVal,
        start_time: selectedTime,
        end_time: selectedEndTime,
        time: selectedTime + ' às ' + selectedEndTime,
        total_price: price,
        status: 'confirmed',
        booking_type: 'avulso',
        payment_method: 'balcao',
        observation: courtName + ' | Titular: ' + name + (cpfDigits ? ' (CPF: ' + formatCpf(cpfDigits) + ')' : '')
      };

      try {
        // Envio Imediato para API Serverless da Vercel (/api/sync)
        fetch('/api/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'push_booking', payload: bookingPayload })
        }).catch(() => {});

        // Gravação direta simultânea nos 2 Bancos de Dados Supabase (DB2 e DB1)
        const writeDb = async (url, key) => {
          try {
            await fetch(url + '/rest/v1/bookings', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                apikey: key,
                Authorization: 'Bearer ' + key,
                Prefer: 'resolution=merge-duplicates,return=minimal'
              },
              body: JSON.stringify(bookingPayload)
            });
          } catch(errDb) {
            console.warn('[Client DualWrite] Erro ao gravar:', url, errDb);
          }
        };

        await Promise.allSettled([
          writeDb(window.ARENA_CLOUD_DBS.db2Url, window.ARENA_CLOUD_DBS.db2Key),
          writeDb(window.ARENA_CLOUD_DBS.db1Url, window.ARENA_CLOUD_DBS.db1Key)
        ]);
      } catch (errBooking) {
        console.warn('Erro ao registrar agendamento:', errBooking);
      }`;

const oldSaveCRLF = oldSaveTarget.replace(/\n/g, '\r\n');
if (indexHtml.includes(oldSaveCRLF)) {
  indexHtml = indexHtml.replace(oldSaveCRLF, newSaveReplacement.replace(/\n/g, '\r\n'));
  console.log('Updated Save in index.html (CRLF)');
} else if (indexHtml.includes(oldSaveTarget)) {
  indexHtml = indexHtml.replace(oldSaveTarget, newSaveReplacement);
  console.log('Updated Save in index.html (LF)');
} else {
  console.error('Could not find oldSaveTarget in index.html!');
  process.exit(1);
}

fs.writeFileSync(indexPath, indexHtml, 'utf8');
console.log('Saved index.html successfully!');
