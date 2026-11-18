const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

console.log('--- handleGameMainAction ---');
const idx1 = content.indexOf('window.handleGameMainAction = function');
console.log(content.substring(idx1, idx1 + 1000));

console.log('--- cancelGame ---');
const idx2 = content.indexOf('window.cancelGame = function');
console.log(content.substring(idx2, idx2 + 1000));
