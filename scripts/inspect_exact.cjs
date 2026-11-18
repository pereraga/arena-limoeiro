const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const html = fs.readFileSync(adminPath, 'utf8');

const pos2 = html.indexOf('Confirmar WhatsApp');
console.log(JSON.stringify(html.substring(pos2 - 400, pos2 + 100)));
