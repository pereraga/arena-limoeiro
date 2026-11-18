const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const html = fs.readFileSync(adminPath, 'utf8');

const posHead = html.indexOf('CABEÇALHO DO JOGO: HORÁRIO, DADOS DO CLIENTE & VALOR');
console.log(html.substring(posHead, posHead + 1200));
