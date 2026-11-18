const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const pos1 = content.indexOf('window.finishGame = function(id) {');
console.log('pos1:', pos1);
console.log(content.substring(pos1, pos1 + 400));

const pos2 = content.indexOf('function finishGame(id) {', pos1 + 10);
console.log('pos2:', pos2);
if (pos2 !== -1) console.log(content.substring(pos2, pos2 + 400));
