const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
let html = fs.readFileSync(adminPath, 'utf8');

const brokenTarget1 = `          <!-- Bloco 3: Valor Financeiro e Botões de Ação -->
          <div class="lg:col-span-4 min-w-0 flex items-center justify-end gap-2 pt-1 sm:pt-0">
            <div class="text-left lg:text-right">
              \${i+ Iniciar Jogo) -->
            <div class="w-full flex items-center justify-end gap-2 flex-nowrap">`;

const fixedReplacement = `          <!-- Bloco 3: Botões de Ação -->
          <div class="lg:col-span-4 min-w-0 flex items-center justify-end gap-2 pt-1 sm:pt-0">
            <!-- BOTÕES DE AÇÃO: JUNTOS NO MOBILE (Detalhes e ações + Iniciar Jogo) -->
            <div class="w-full flex items-center justify-end gap-2 flex-nowrap">`;

const brokenCRLF = brokenTarget1.replace(/\n/g, '\r\n');
if (html.includes(brokenCRLF)) {
  html = html.replace(brokenCRLF, fixedReplacement.replace(/\n/g, '\r\n'));
  console.log('Fixed broken target (CRLF)!');
} else if (html.includes(brokenTarget1)) {
  html = html.replace(brokenTarget1, fixedReplacement);
  console.log('Fixed broken target (LF)!');
} else {
  console.log('Using index search for broken snippet...');
  const idx = html.indexOf('${i+ Iniciar Jogo) -->');
  if (idx !== -1) {
    const beforeIdx = html.lastIndexOf('<!-- Bloco 3:', idx);
    const afterIdx = html.indexOf('<div class="w-full flex items-center justify-end gap-2 flex-nowrap">', idx);
    if (beforeIdx !== -1 && afterIdx !== -1) {
      html = html.substring(0, beforeIdx) + fixedReplacement.replace(/\n/g, '\r\n') + '\r\n' + html.substring(afterIdx + '<div class="w-full flex items-center justify-end gap-2 flex-nowrap">'.length);
      console.log('Fixed via index slicing!');
    }
  }
}

fs.writeFileSync(adminPath, html, 'utf8');
console.log('Saved public/admin.html');
