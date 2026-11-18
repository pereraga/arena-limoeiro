const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

console.log('--- openNoShow ---');
const idx1 = content.indexOf('window.openNoShow = function');
console.log(content.substring(idx1, idx1 + 1500));

console.log('--- finishGame submit / confirm ---');
const idx2 = content.indexOf('confirmFinishGame');
console.log(content.substring(idx2 - 100, idx2 + 1500));
