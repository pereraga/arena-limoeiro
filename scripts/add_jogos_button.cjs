const fs = require('fs');

const adminPath = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system/public/admin.html';
let html = fs.readFileSync(adminPath, 'utf8');

const targetBtn = '<!-- Clientes Cadastrados (Aba Ativa Inicial) -->\r\n        <button id="btnSubtab-clientes" onclick="switchCadastrosSubTab(\'clientes\')" class="px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer bg-slate-900 text-white shadow border border-slate-900 flex items-center gap-1.5 shrink-0 whitespace-nowrap">\r\n          <span>👥 Clientes Cadastrados</span>\r\n        </button>';

const replacementBtn = '<!-- ⚽ Todos os Agendamentos & Jogos -->\r\n        <button id="btnSubtab-jogos" onclick="switchCadastrosSubTab(\'jogos\')" class="px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 hover:border-slate-300 shadow-xs flex items-center gap-1.5 shrink-0 whitespace-nowrap">\r\n          <i data-lucide="calendar-check" class="w-3.5 h-3.5 text-emerald-600"></i>\r\n          <span>⚽ Jogos & Reservas</span>\r\n          <span id="subtabBadgeJogosCount" class="px-1.5 py-0.2 bg-emerald-100 text-emerald-800 rounded-full text-[10px] font-black">...</span>\r\n        </button>\r\n\r\n        <!-- Clientes Cadastrados (Aba Ativa Inicial) -->\r\n        <button id="btnSubtab-clientes" onclick="switchCadastrosSubTab(\'clientes\')" class="px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer bg-slate-900 text-white shadow border border-slate-900 flex items-center gap-1.5 shrink-0 whitespace-nowrap">\r\n          <span>👥 Clientes Cadastrados</span>\r\n        </button>';

console.log('Includes targetBtn:', html.includes(targetBtn));
if (html.includes(targetBtn)) {
  html = html.replace(targetBtn, replacementBtn);
  console.log('Added btnSubtab-jogos to admin.html');
}

fs.writeFileSync(adminPath, html, 'utf8');
