const fs = require('fs');

let adm = fs.readFileSync('public/admin.html', 'utf8');
const isCrlf = adm.includes('\r\n');
if (isCrlf) adm = adm.replace(/\r\n/g, '\n');

// 3. Status line sem corte de horário
const targetStatus = `<div class="hidden sm:flex items-center justify-between pt-1 sm:pt-2">
              <div class="text-[11px] sm:text-xs font-semibold text-slate-700 flex items-center gap-1.5 sm:gap-2 truncate">
                Status:
                <span class="inline-flex items-center gap-1 sm:gap-1.5 font-semibold truncate \${statusInlineTextColor}">
                  <span class="\${statusInlineDot}"></span> \${statusInlineText}
                </span>
              </div>`;

const replaceStatus = `<div class="hidden sm:flex items-center justify-between pt-1 sm:pt-2 min-w-0">
              <div class="text-[11px] sm:text-xs font-semibold text-slate-700 flex items-center gap-1.5 sm:gap-2 min-w-0">
                <span class="shrink-0">Status:</span>
                <span class="inline-flex items-center gap-1 sm:gap-1.5 font-semibold \${statusInlineTextColor}">
                  <span class="\${statusInlineDot}"></span> \${statusInlineText}
                </span>
              </div>`;

if (adm.includes(targetStatus)) {
  adm = adm.replace(targetStatus, replaceStatus);
  console.log('✅ Linha de status refinada para não cortar horários');
} else {
  console.warn('❌ targetStatus não encontrado');
}

// 4. BroadcastChannel listener com limpeza de cache e atualização total
const targetBc = `        if (!window.adminGameState.bookings.some(x => x.id === b.id)) {
          window.adminGameState.bookings.unshift(b);
          renderMovementMatches();
          renderCadastrosBookingsList();
        }`;

const replaceBc = `        if (!window.adminGameState.bookings.some(x => x.id === b.id)) {
          window.adminGameState.bookings.unshift(b);
          if (window.__matchesCacheByDate) window.__matchesCacheByDate.clear();
          renderMovementMatches();
          renderCadastrosBookingsList();
          if (typeof window.updateMovementCalendarStrip === 'function') window.updateMovementCalendarStrip();
        }`;

if (adm.includes(targetBc)) {
  adm = adm.replace(targetBc, replaceBc);
  console.log('✅ BroadcastChannel listener atualizado com limpeza de cache');
} else {
  console.warn('❌ targetBc não encontrado');
}

if (isCrlf) adm = adm.replace(/\n/g, '\r\n');
fs.writeFileSync('public/admin.html', adm, 'utf8');
console.log('Salvo public/admin.html com sucesso.');
