const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const html = fs.readFileSync(adminPath, 'utf8');

const regex = /lg:col-span-\d+/g;
let match;
const posCard = html.lastIndexOf('btn-zap-confirm-');
const cardChunk = html.substring(posCard - 12000, posCard + 500);

let m2;
while ((m2 = regex.exec(cardChunk)) !== null) {
  console.log('Found:', m2[0], 'at relative pos:', m2.index);
}
