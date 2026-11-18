const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const html = fs.readFileSync(adminPath, 'utf8');
const pos = html.lastIndexOf('btn-zap-confirm-');
console.log(html.substring(pos - 12000, pos - 8500));
