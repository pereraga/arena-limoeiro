const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const html = fs.readFileSync(adminPath, 'utf8');

const pos = html.indexOf('SEÇÃO RECOLHÍVEL: DETALHES');
console.log(html.substring(pos - 600, pos + 200));
