const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const html = fs.readFileSync(adminPath, 'utf8');

const posBloco3 = html.indexOf('<!-- Bloco 3: Valor Financeiro e Botões de Ação -->');
console.log(html.substring(posBloco3 + 1200, posBloco3 + 3000));
