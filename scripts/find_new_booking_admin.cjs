const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

let idx = 0;
while ((idx = content.indexOf('Nova Reserva Balcão', idx)) !== -1) {
  console.log('Match Nova Reserva Balcão at', idx);
  console.log(content.substring(idx - 60, idx + 200));
  idx += 'Nova Reserva Balcão'.length;
}

const posSave = content.indexOf('saveManualBooking');
console.log('saveManualBooking at:', posSave);
if (posSave !== -1) {
  console.log(content.substring(posSave - 50, posSave + 1200));
}
