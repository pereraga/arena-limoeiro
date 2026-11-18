const fs = require('fs');
const filePath = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system/public/admin.html';
let html = fs.readFileSync(filePath, 'utf8');

const p = html.indexOf('Editar contrato');
const start = html.lastIndexOf('<button', p);
const end = html.indexOf('</button>', p) + 9;
const target = html.slice(start, end);

const zapBtn = `\r\n\r\n              <button type="button" onclick="window.sendBookingWhatsAppConfirmation('\${m.id}')" class="w-full sm:w-auto px-3 py-2 sm:px-3.5 sm:py-2 rounded-xl text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 hover:border-emerald-400 transition flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer truncate" title="Enviar mensagem de confirmação para o WhatsApp do cliente">\r\n                <i class="fa-brands fa-whatsapp text-emerald-600 text-sm"></i> Confirmar WhatsApp\r\n              </button>`;

const replacement = target + zapBtn;
html = html.replace(target, replacement);
fs.writeFileSync(filePath, html, 'utf8');
console.log('OK: Botão Confirmar WhatsApp inserido com sucesso!');
