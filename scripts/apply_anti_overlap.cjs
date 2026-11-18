const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
let html = fs.readFileSync(adminPath, 'utf8');

// 1. Update Bloco 1 to include min-w-0
const oldBloco1 = '<div class="lg:col-span-3 sm:max-w-xs w-full bg-gradient-to-br from-emerald-50 via-teal-50/40 to-slate-50';
const newBloco1 = '<div class="lg:col-span-3 min-w-0 sm:max-w-xs w-full bg-gradient-to-br from-emerald-50 via-teal-50/40 to-slate-50';
if (html.includes(oldBloco1)) {
  html = html.replace(oldBloco1, newBloco1);
  console.log('Bloco 1 updated with min-w-0');
}

// 2. Update Bloco 2 from lg:col-span-6 to lg:col-span-5 min-w-0
const oldBloco2 = '<div class="lg:col-span-6 space-y-2 sm:space-y-3">';
const newBloco2 = '<div class="lg:col-span-5 min-w-0 space-y-2 sm:space-y-3">';
if (html.includes(oldBloco2)) {
  html = html.replace(oldBloco2, newBloco2);
  console.log('Bloco 2 updated to lg:col-span-5 min-w-0');
} else {
  console.error('oldBloco2 not found!');
}

// 3. Update Bloco 3 from lg:col-span-3 to lg:col-span-4 min-w-0
const oldBloco3 = '<div class="lg:col-span-3 flex lg:flex-col items-center lg:items-end justify-between lg:justify-start gap-2.5 sm:gap-4 pt-1 sm:pt-0">';
const newBloco3 = '<div class="lg:col-span-4 min-w-0 flex lg:flex-col items-center lg:items-end justify-between lg:justify-center gap-2 sm:gap-3 pt-1 sm:pt-0">';
if (html.includes(oldBloco3)) {
  html = html.replace(oldBloco3, newBloco3);
  console.log('Bloco 3 updated to lg:col-span-4 min-w-0');
} else {
  console.error('oldBloco3 not found!');
}

// 4. Update action buttons container in Bloco 3
const oldBtnWrap = '<div class="w-auto lg:w-full flex items-center justify-end gap-1.5">';
const newBtnWrap = '<div class="w-full flex items-center justify-end gap-2 flex-nowrap">';
if (html.includes(oldBtnWrap)) {
  html = html.replace(oldBtnWrap, newBtnWrap);
  console.log('Action buttons wrapper updated');
} else {
  console.error('oldBtnWrap not found!');
}

// 5. Update btn-zap-confirm and btn-main-action paddings
const oldZapBtn = `<button type="button" id="btn-zap-confirm-\${m.id}" onclick="window.sendBookingWhatsAppConfirmation('\${m.id}')" class="px-2.5 py-2 sm:px-4 sm:py-2.5 rounded-full font-bold text-xs text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 hover:border-emerald-400 transition-all duration-200 active:scale-95 flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer shrink-0" title="Confirmar agendamento no WhatsApp">
                  <i class="fa-brands fa-whatsapp text-emerald-600 text-sm"></i>
                  <span class="hidden sm:inline">Confirmar </span>WhatsApp
                </button>`;

const newZapBtn = `<button type="button" id="btn-zap-confirm-\${m.id}" onclick="window.sendBookingWhatsAppConfirmation('\${m.id}')" class="px-3 py-1.5 sm:px-3 sm:py-2 rounded-full font-bold text-xs text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 hover:border-emerald-400 transition-all duration-200 active:scale-95 flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer shrink-0" title="Confirmar agendamento no WhatsApp">
                  <i class="fa-brands fa-whatsapp text-emerald-600 text-sm"></i>
                  <span class="hidden xl:inline">Confirmar </span>WhatsApp
                </button>`;

if (html.includes(oldZapBtn)) {
  html = html.replace(oldZapBtn, newZapBtn);
  console.log('btn-zap-confirm sizing updated');
} else {
  console.log('oldZapBtn exact string not found, doing flexible match...');
  const zapIdx = html.indexOf('id="btn-zap-confirm-${m.id}"');
  if (zapIdx !== -1) {
    const zapEnd = html.indexOf('</button>', zapIdx) + '</button>'.length;
    html = html.substring(0, zapIdx - '<button type="button" '.length) + newZapBtn + html.substring(zapEnd);
    console.log('btn-zap-confirm replaced via flexible index match');
  }
}

// 6. Update btn-main-action (Iniciar Jogo)
const oldMainAction = 'class="px-3.5 py-2 sm:px-6 sm:py-2.5 rounded-full font-bold text-xs text-white bg-emerald-700 hover:bg-emerald-600 shadow-md shadow-emerald-700/25 transition-all duration-300 active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer shrink-0"';
const newMainAction = 'class="px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full font-bold text-xs text-white bg-emerald-700 hover:bg-emerald-600 shadow-md shadow-emerald-700/25 transition-all duration-300 active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer shrink-0"';
if (html.includes(oldMainAction)) {
  html = html.replace(oldMainAction, newMainAction);
  console.log('btn-main-action (Iniciar) sizing updated');
}

// 7. Update btn-main-action (Finalizar)
const oldLiveAction = 'class="px-4 py-2 sm:px-6 sm:py-2.5 rounded-full font-bold text-xs text-white bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 shadow-md shadow-red-600/30 transition-all duration-300 active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer shrink-0"';
const newLiveAction = 'class="px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full font-bold text-xs text-white bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 shadow-md shadow-red-600/30 transition-all duration-300 active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer shrink-0"';
if (html.includes(oldLiveAction)) {
  html = html.replace(oldLiveAction, newLiveAction);
  console.log('btn-main-action (Finalizar) sizing updated');
}

// 8. Update handleGameMainAction button class
const oldHandleClass = 'btn.className = "w-full sm:w-auto px-6 py-2.5 rounded-full font-bold text-xs text-white bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 shadow-md shadow-red-600/30 transition-all duration-300 active:scale-95 flex items-center justify-center gap-2 cursor-pointer";';
const newHandleClass = 'btn.className = "px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full font-bold text-xs text-white bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 shadow-md shadow-red-600/30 transition-all duration-300 active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer shrink-0";';
if (html.includes(oldHandleClass)) {
  html = html.replace(oldHandleClass, newHandleClass);
  console.log('handleGameMainAction button class updated');
}

fs.writeFileSync(adminPath, html, 'utf8');
console.log('public/admin.html successfully modified!');
