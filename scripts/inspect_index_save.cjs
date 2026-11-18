const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '..', 'public', 'index.html');
const content = fs.readFileSync(indexPath, 'utf8');

const pos = content.indexOf('bookingPayload');
console.log(content.substring(pos - 100, pos + 1600));
