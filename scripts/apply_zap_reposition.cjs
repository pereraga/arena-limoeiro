const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
let html = fs.readFileSync(adminPath, 'utf8');

// 1. Remove from bottom bar
const zapBottomStart = html.indexOf('<button type="button" onclick="window.sendBookingWhatsAppConfirmation(\'${m.id}\')"');
if (zapBottomStart !== -1) {
  const zapBottomEnd = html.indexOf('</button>', zapBottomStart) + '</button>'.length;
  // Also remove trailing whitespace/newline
  let endPos = zapBottomEnd;
  while (html[endPos] === '\r' || html[endPos] === '\n' || html[endPos] === ' ') {
    endPos++;
  }
  html = html.substring(0, zapBottomStart) + html.substring(endPos);
  console.log('Removed bottom WhatsApp button successfully!');
} else {
  console.log('Bottom WhatsApp button not found (may already be removed)');
}

// 2. Add to left of Iniciar Jogo
const searchPattern = '<button type="button" id="btn-main-action-${m.id}" onclick="handleGameMainAction(\'${m.id}\')" title="Iniciar jogo na quadra"';
const posInit = html.indexOf(searchPattern);
if (posInit === -1) {
  console.error('Could not find Iniciar Jogo button searchPattern!');
  process.exit(1);
}

// Check if WhatsApp button is already right before it
const checkExisting = html.substring(posInit - 300, posInit);
if (checkExisting.includes('btn-zap-confirm-')) {
  console.log('WhatsApp button already positioned to the left of Iniciar Jogo!');
} else {
  const zapTopBtn = `<button type="button" id="btn-zap-confirm-\${m.id}" onclick="window.sendBookingWhatsAppConfirmation('\${m.id}')" class="px-2.5 py-2 sm:px-4 sm:py-2.5 rounded-full font-bold text-xs text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 hover:border-emerald-400 transition-all duration-200 active:scale-95 flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer shrink-0" title="Confirmar agendamento no WhatsApp">
                  <i class="fa-brands fa-whatsapp text-emerald-600 text-sm"></i>
                  <span class="hidden sm:inline">Confirmar </span>WhatsApp
                </button>
                `;
  html = html.substring(0, posInit) + zapTopBtn + html.substring(posInit);
  console.log('Added WhatsApp button to the left of Iniciar Jogo successfully!');
}

// 3. Ensure handleGameMainAction hides zapBtn when starting game
if (!html.includes("btn-zap-confirm-' + id")) {
  const targetHandle = 'btn.title = "Finalizar partida";\r\n      }';
  const targetHandleLF = 'btn.title = "Finalizar partida";\n      }';
  if (html.includes(targetHandle)) {
    html = html.replace(targetHandle, 'btn.title = "Finalizar partida";\r\n      }\r\n      const zapBtn = document.getElementById("btn-zap-confirm-" + id);\r\n      if (zapBtn) zapBtn.style.display = "none";');
    console.log('Updated handleGameMainAction (CRLF) successfully!');
  } else if (html.includes(targetHandleLF)) {
    html = html.replace(targetHandleLF, 'btn.title = "Finalizar partida";\n      }\n      const zapBtn = document.getElementById("btn-zap-confirm-" + id);\n      if (zapBtn) zapBtn.style.display = "none";');
    console.log('Updated handleGameMainAction (LF) successfully!');
  } else {
    console.log('targetHandle string not found, searching position...');
    const posHandle = html.indexOf('btn.title = "Finalizar partida";');
    if (posHandle !== -1) {
      const bracePos = html.indexOf('}', posHandle);
      if (bracePos !== -1) {
        html = html.substring(0, bracePos + 1) + '\n      const zapBtn = document.getElementById("btn-zap-confirm-" + id);\n      if (zapBtn) zapBtn.style.display = "none";' + html.substring(bracePos + 1);
        console.log('Inserted zapBtn hide via offset!');
      }
    }
  }
}

fs.writeFileSync(adminPath, html, 'utf8');
console.log('public/admin.html updated and saved successfully!');
