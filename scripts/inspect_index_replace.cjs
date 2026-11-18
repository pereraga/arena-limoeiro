const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '..', 'public', 'index.html');
const content = fs.readFileSync(indexPath, 'utf8');

const posInit = content.indexOf('window.SUPABASE_URL =');
console.log('--- Init context ---');
console.log(content.substring(posInit - 50, posInit + 400));

const posSave = content.indexOf('const bookingPayload =');
console.log('--- Save context ---');
console.log(content.substring(posSave - 80, posSave + 1200));
