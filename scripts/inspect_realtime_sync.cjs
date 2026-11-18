const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const pos = content.indexOf('function setupArenaRealtimeSync');
console.log(content.substring(pos + 3500, pos + 7000));
