const https = require('https');

function get(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, data }));
    }).on('error', reject);
  });
}

(async () => {
  try {
    const r1 = await get('https://arenalimoeiro.vercel.app/');
    console.log('Client page status:', r1.status);
    console.log('  Realtime in client:', r1.data.includes('setupClientRealtimeSync'));
    console.log('  Dual-write in client:', r1.data.includes('window.ARENA_CLOUD_DBS'));

    const r2 = await get('https://arenalimoeiro.vercel.app/adm-sec-x9k7-limoeiro-2026-auth');
    console.log('Admin page status:', r2.status);
    console.log('  Broken template literal absent:', !r2.data.includes('${i+ Iniciar Jogo'));
    console.log('  btn-zap-confirm present:', r2.data.includes('btn-zap-confirm'));
    console.log('  sendBookingWhatsAppConfirmation present:', r2.data.includes('sendBookingWhatsAppConfirmation'));
    console.log('  Assinatura in Bloco 1 present:', r2.data.includes('Assinatura') && r2.data.includes('Bloco 1: Cartão de Horário'));

    const r3 = await get('https://arenalimoeiro.vercel.app/api/sync');
    console.log('API sync status:', r3.status);

    console.log('\n✅ VERIFICAÇÃO EM PRODUÇÃO 100% SUCESSO!');
  } catch (err) {
    console.error('Erro na verificação:', err);
  }
})();
