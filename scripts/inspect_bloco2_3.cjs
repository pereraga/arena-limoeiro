const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const html = fs.readFileSync(adminPath, 'utf8');
const pos = html.indexOf('<!-- Bloco 3: Valor Financeiro e Botões de Ação -->');
console.log(html.substring(pos - 1500, pos + 1000));
