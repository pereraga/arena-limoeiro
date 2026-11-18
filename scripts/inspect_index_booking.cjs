const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '..', 'public', 'index.html');
const content = fs.readFileSync(indexPath, 'utf8');

const pos = content.indexOf('bookingPayload');
console.log('bookingPayload pos:', pos);
console.log(content.substring(pos - 300, pos + 1200));
