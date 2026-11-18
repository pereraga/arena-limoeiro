const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const pos = content.indexOf('function saveAdminGameState');
if (pos === -1) {
  const p2 = content.indexOf('saveAdminGameState =');
  console.log('p2:', p2);
  console.log(content.substring(p2, p2 + 800));
} else {
  console.log('pos:', pos);
  console.log(content.substring(pos, pos + 800));
}
