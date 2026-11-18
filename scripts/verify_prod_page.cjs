const https = require('https');

https.get('https://arenalimoeiro.vercel.app/adm-sec-x9k7-limoeiro-2026-auth', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('Production HTTP Status:', res.statusCode);
    console.log('Includes broken snippet:', data.includes('${i+'));
    console.log('Includes Bloco 3 Botoes de Acao:', data.includes('<!-- Bloco 3: Botões de Ação -->'));
    console.log('Includes Assinatura inside Horario Reservado:', data.includes('Informação de Assinatura / Valor dentro do Horário Reservado'));
  });
});
