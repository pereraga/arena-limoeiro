const fs = require('fs');

function buildZapMsg(g, court) {
  const name = g.customer_name || g.name || 'Cliente';
  const rawDate = g.date || '2026-11-18';
  let formattedDate = rawDate;
  const daysOfWeek = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
  try {
    const [y, m, d] = rawDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d, 12, 0, 0);
    const dayName = daysOfWeek[dt.getDay()];
    formattedDate = dayName + ', ' + String(d).padStart(2, '0') + '/' + String(m).padStart(2, '0') + '/' + y;
  } catch(e) {}

  const start = g.start_time || '18:00';
  const end = g.end_time || '19:00';
  const courtName = court ? court.name : 'Quadra Arena';
  const price = Number(g.total_price !== undefined ? g.total_price : (g.price || 0));
  const priceStr = price > 0 ? ('R$ ' + price.toFixed(2).replace('.', ',')) : 'A combinar';
  const isAvulso = !g.isMensalista && g.booking_type !== 'mensalista' && g.type !== 'Mensalista';
  const tipoLabel = isAvulso ? 'Avulso' : 'Mensalista';
  const paymentStatus = (g.payment_status === 'paid' || g.payment === 'Pago') ? 'Pago ✅' : 'Pendente no Balcão ⏳';

  const msg = 
`🏟️ *ARENA LIMOEIRO - COMPLEXO POLIESPORTIVO*
Olá, *${name}*! 👋

Seu agendamento *${tipoLabel}* está *CONFIRMADO*! ⚽🔥

📅 *Data:* ${formattedDate}
⏰ *Horário:* ${start} às ${end}
🏟️ *Quadra:* ${courtName}
💰 *Valor:* ${priceStr}
💳 *Pagamento:* ${paymentStatus}

📍 *Local:* Arena Limoeiro
⚠️ *Dica:* Chegue com 10 minutos de antecedência para aquecimento.

Aguardamos você para uma grande partida! Qualquer dúvida, basta responder esta mensagem. 👍`;

  return msg;
}

const sample = buildZapMsg({
  customer_name: 'Liz Martins Souza',
  date: '2026-11-18',
  start_time: '08:00',
  end_time: '09:00',
  total_price: 95,
  payment_status: 'pending',
  booking_type: 'avulso'
}, { name: 'FUT 5 - SOCCER 5' });

console.log(sample);
