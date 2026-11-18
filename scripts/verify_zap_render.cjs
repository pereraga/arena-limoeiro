const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const html = fs.readFileSync(adminPath, 'utf8');

const lastPosZap = html.lastIndexOf('btn-zap-confirm-');
console.log('--- HTML render context ---');
console.log(html.substring(lastPosZap - 80, lastPosZap + 650));
