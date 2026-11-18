const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const html = fs.readFileSync(adminPath, 'utf8');

const startPos = html.indexOf('<!-- CABEÇALHO DO JOGO: HORÁRIO, DADOS DO CLIENTE & VALOR -->');
const endPos = html.indexOf('<!-- SEÇÃO RECOLHÍVEL: DETALHES, AJUSTES DE TEMPO E OUTROS BOTÕES -->');

console.log('--- Current Header HTML (length ' + (endPos - startPos) + ') ---');
console.log(html.substring(startPos, endPos));
