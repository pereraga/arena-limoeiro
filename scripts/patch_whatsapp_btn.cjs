const fs = require('fs');
const filePath = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system/public/admin.html';
let html = fs.readFileSync(filePath, 'utf8');

// 1. Adiciona a função window.sendBookingWhatsAppConfirmation
const fnDef = `
  // Enviar Confirmação de Agendamento Profissional no WhatsApp
  window.sendBookingWhatsAppConfirmation = function(id) {
    const g = (typeof window.getGame === 'function') ? window.getGame(id) : ((window.adminGameState.bookings || []).find(b => String(b.id) === String(id)));
    if (!g) {
      if (typeof arenaToast === 'function') arenaToast('Reserva não encontrada.');
      return;
    }

    const name = g.customer_name || g.name || 'Cliente';
    const rawPhone = g.customer_phone || g.phone || '';
    const cleanPhone = String(rawPhone).replace(/\\D/g, '');

    if (!cleanPhone || cleanPhone.length < 8) {
      alert('Esta reserva não possui telefone válido cadastrado para envio.');
      return;
    }

    const court = (typeof getCourtById === 'function') ? getCourtById(g.court_id || g.courtId) : { name: 'Quadra Arena' };
    const rawDate = g.date || ((typeof window.getSystemToday === 'function') ? window.getSystemToday() : '');
    let formattedDate = rawDate;
    const daysOfWeek = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
    try {
      if (rawDate && rawDate.includes('-')) {
        const [y, m, d] = rawDate.split('-').map(Number);
        const dt = new Date(y, m - 1, d, 12, 0, 0);
        const dayName = daysOfWeek[dt.getDay()];
        formattedDate = dayName + ', ' + String(d).padStart(2, '0') + '/' + String(m).padStart(2, '0') + '/' + y;
      }
    } catch(e) {}

    const start = g.start_time || (g.time ? g.time.split(' ')[0] : '18:00');
    const end = g.end_time || (g.time && g.time.includes('às') ? g.time.split('às')[1].trim() : '19:00');
    const courtName = court ? court.name : 'Arena Limoeiro';
    const price = Number(g.total_price !== undefined ? g.total_price : (g.price || 0));
    const priceStr = price > 0 ? ('R$ ' + price.toFixed(2).replace('.', ',')) : 'A combinar';
    const isAvulso = !g.isMensalista && g.booking_type !== 'mensalista' && g.type !== 'Mensalista';
    const tipoLabel = isAvulso ? 'Avulso' : 'Mensalista';
    const paymentStatus = (g.payment_status === 'paid' || g.payment === 'Pago') ? 'Pago ✅' : 'Pendente no Balcão ⏳';

    const msg = 
\`🏟️ *ARENA LIMOEIRO - COMPLEXO POLIESPORTIVO*
Olá, *\${name}*! 👋

Seu agendamento *\${tipoLabel}* está *CONFIRMADO*! ⚽🔥

📅 *Data:* \${formattedDate}
⏰ *Horário:* \${start} às \${end}
🏟️ *Quadra:* \${courtName}
💰 *Valor:* \${priceStr}
💳 *Pagamento:* \${paymentStatus}

📍 *Local:* Arena Limoeiro
⚠️ *Dica:* Chegue com 10 minutos de antecedência para aquecimento.

Aguardamos você para uma grande partida! Qualquer dúvida, basta responder esta mensagem. 👍\`;

    let finalPhone = cleanPhone;
    if (!finalPhone.startsWith('55') && (finalPhone.length === 10 || finalPhone.length === 11)) {
      finalPhone = '55' + finalPhone;
    }

    const zapUrl = 'https://api.whatsapp.com/send?phone=' + finalPhone + '&text=' + encodeURIComponent(msg);
    window.open(zapUrl, '_blank');
    if (typeof arenaToast === 'function') {
      arenaToast('✓ Abrindo WhatsApp para ' + name + '...');
    }
  };
`;

// Insere a função antes de window.duplicateGame ou no local de utilitários
const pDuplicate = html.indexOf('window.duplicateGame =');
if (pDuplicate > 0) {
  html = html.slice(0, pDuplicate) + fnDef + '\r\n\r\n  ' + html.slice(pDuplicate);
  console.log('1. Função window.sendBookingWhatsAppConfirmation inserida');
} else {
  console.error('ERRO: Não encontrou window.duplicateGame');
}

// 2. Insere o botão de WhatsApp no bloco de botões secundários do card
const targetBtns = `<button type="button" onclick="openContract('\${m.id}')" class="w-full sm:w-auto px-3 py-2 sm:px-3.5 sm:py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 transition flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer truncate">
                <i class="fa-solid fa-file-contract text-slate-400"></i> Editar contrato
              </button>`;

const replacementBtns = `<button type="button" onclick="openContract('\${m.id}')" class="w-full sm:w-auto px-3 py-2 sm:px-3.5 sm:py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 transition flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer truncate">
                <i class="fa-solid fa-file-contract text-slate-400"></i> Editar contrato
              </button>

              <button type="button" onclick="window.sendBookingWhatsAppConfirmation('\${m.id}')" class="w-full sm:w-auto px-3 py-2 sm:px-3.5 sm:py-2 rounded-xl text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 hover:border-emerald-400 transition flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer truncate" title="Enviar mensagem de confirmação para o WhatsApp do cliente">
                <i class="fa-brands fa-whatsapp text-emerald-600 text-sm"></i> Confirmar WhatsApp
              </button>`;

if (html.includes(targetBtns)) {
  html = html.replace(targetBtns, replacementBtns);
  console.log('2. Botão Confirmar WhatsApp inserido na barra de ações');
} else {
  console.log('2. targetBtns não encontrado exato (CRLF/LF), buscando flexível...');
  const targetBtnsLF = targetBtns.replace(/\r\n/g, '\n');
  if (html.includes(targetBtnsLF)) {
    html = html.replace(targetBtnsLF, replacementBtns.replace(/\r\n/g, '\n'));
    console.log('2. Botão Confirmar WhatsApp inserido com LF');
  } else {
    console.error('ERRO: Não encontrou bloco de botões para inserção');
  }
}

fs.writeFileSync(filePath, html, 'utf8');
console.log('Finalizado com sucesso!');
