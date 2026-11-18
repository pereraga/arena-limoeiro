const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
let html = fs.readFileSync(adminPath, 'utf8');

// 1. Move the Assinatura/Valor block into Bloco 1 (Horário Reservado)
const oldBloco1Target = `            <div class="my-1.5 sm:my-3">
              <div class="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-heading flex items-baseline gap-1">
                \${startT}
                <span class="text-xs sm:text-sm font-semibold text-slate-500">até \${endT}</span>
              </div>
              <div class="text-[11px] sm:text-xs text-slate-500 mt-0.5 flex items-center gap-1.5 font-medium truncate">
                <i class="fa-solid fa-calendar-day text-emerald-600 text-[10px] sm:text-[11px]"></i> \${observation}
              </div>
            </div>`;

const newBloco1Replacement = `            <div class="my-1.5 sm:my-2.5">
              <div class="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight font-heading flex items-baseline gap-1">
                \${startT}
                <span class="text-xs sm:text-sm font-semibold text-slate-500">até \${endT}</span>
              </div>
              <div class="text-[11px] sm:text-xs text-slate-500 mt-0.5 flex items-center gap-1.5 font-medium truncate">
                <i class="fa-solid fa-calendar-day text-emerald-600 text-[10px] sm:text-[11px]"></i> \${observation}
              </div>
            </div>

            <!-- Informação de Assinatura / Valor dentro do Horário Reservado -->
            <div class="pt-2 pb-1.5 border-t border-emerald-200/60 flex items-center justify-between">
              \${isMensalista ? \`
              <div>
                <div class="text-[9px] font-black text-purple-700 uppercase tracking-wider">Assinatura</div>
                <div id="mainPriceDisplay-\${m.id}" class="text-base sm:text-lg font-black text-purple-950 font-heading leading-tight">Mensalista</div>
              </div>
              <span class="inline-flex items-center text-[10px] font-black text-purple-800 bg-purple-100/90 px-2.5 py-0.5 rounded-lg border border-purple-200 shadow-2xs">
                <i class="fa-solid fa-circle-check text-[9px] mr-1 text-purple-600"></i> Mensal
              </span>
              \` : \`
              <div>
                <div class="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Valor Contratado</div>
                <div id="mainPriceDisplay-\${m.id}" class="text-base sm:text-lg font-extrabold text-slate-900 font-heading leading-tight">R$ \${currentTotalStr}</div>
              </div>
              <span class="inline-flex items-center text-[10px] px-2.5 py-0.5 rounded-lg font-bold shadow-2xs \${payBadgeClass}">
                \${payBadgeIcon} \${payment}
              </span>
              \`}
            </div>`;

// Check CRLF or LF in oldBloco1Target
const oldBloco1CRLF = oldBloco1Target.replace(/\n/g, '\r\n');
if (html.includes(oldBloco1CRLF)) {
  html = html.replace(oldBloco1CRLF, newBloco1Replacement.replace(/\n/g, '\r\n'));
  console.log('Inserted Assinatura/Valor into Bloco 1 (CRLF) successfully');
} else if (html.includes(oldBloco1Target)) {
  html = html.replace(oldBloco1Target, newBloco1Replacement);
  console.log('Inserted Assinatura/Valor into Bloco 1 (LF) successfully');
} else {
  console.log('Searching via substring index for Bloco 1...');
  const posObs = html.indexOf('text-emerald-600 text-[10px] sm:text-[11px]"></i> ${observation}');
  if (posObs !== -1) {
    const endDivPos = html.indexOf('</div>\r\n            </div>', posObs);
    const endDivPosLF = html.indexOf('</div>\n            </div>', posObs);
    const targetEnd = endDivPos !== -1 ? (endDivPos + '</div>\r\n            </div>'.length) : (endDivPosLF + '</div>\n            </div>'.length);
    html = html.substring(0, targetEnd) + '\r\n\r\n' + newBloco1Replacement.replace(/\n/g, '\r\n') + html.substring(targetEnd);
    console.log('Inserted Assinatura/Valor into Bloco 1 via offset');
  } else {
    console.error('Could not locate Bloco 1 insertion point!');
    process.exit(1);
  }
}

// 2. Remove the old Assinatura/Valor block from Bloco 3
const bloco3HeaderSearch = '<!-- Bloco 3: Valor Financeiro e Botões de Ação -->';
const bloco3Pos = html.indexOf(bloco3HeaderSearch);
if (bloco3Pos === -1) {
  console.error('Could not find bloco3HeaderSearch!');
  process.exit(1);
}

// Locate `<div class="text-left lg:text-right">` inside Bloco 3
const textLeftPos = html.indexOf('<div class="text-left lg:text-right">', bloco3Pos);
const btnWrapPos = html.indexOf('<!-- BOTÕES DE AÇÃO: JUNTOS NO MOBILE', bloco3Pos);

if (textLeftPos !== -1 && btnWrapPos !== -1 && textLeftPos < btnWrapPos) {
  // Find where `<div class="text-left lg:text-right">` ends before `btnWrapPos`
  // It ends with `</div>` before the comment
  const endDivTextLeft = html.lastIndexOf('</div>', btnWrapPos) + '</div>'.length;
  
  // Replace the Bloco 3 container declaration and remove the textLeft div
  const oldContainer = '<div class="lg:col-span-4 min-w-0 flex lg:flex-col items-center lg:items-end justify-between lg:justify-center gap-2 sm:gap-3 pt-1 sm:pt-0">';
  const newContainer = '<div class="lg:col-span-4 min-w-0 flex items-center justify-end gap-2 pt-1 sm:pt-0">';
  
  html = html.replace(oldContainer, newContainer);
  
  // Cut out the text-left div
  html = html.substring(0, textLeftPos) + html.substring(btnWrapPos);
  console.log('Removed old Assinatura/Valor from Bloco 3 successfully');
} else {
  console.error('Could not find textLeftPos or btnWrapPos in Bloco 3!');
  process.exit(1);
}

fs.writeFileSync(adminPath, html, 'utf8');
console.log('public/admin.html successfully updated and saved!');
