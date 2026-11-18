const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const pos = content.indexOf('window.saveEditGame = function');
console.log(content.substring(pos + 2000, pos + 3500));
