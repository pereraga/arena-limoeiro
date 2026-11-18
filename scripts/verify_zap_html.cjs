const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const html = fs.readFileSync(adminPath, 'utf8');

const posZap = html.indexOf('btn-zap-confirm-');
console.log('--- btn-zap-confirm context ---');
console.log(html.substring(posZap - 100, posZap + 650));

const posBottom = html.indexOf('openContract');
console.log('--- Bottom bar openContract context ---');
console.log(html.substring(posBottom - 50, posBottom + 500));
