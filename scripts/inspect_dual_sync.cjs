const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const pos = content.indexOf('__arenaDualSyncHidden =');
if (pos === -1) {
  const p2 = content.indexOf('__arenaDualSyncHidden');
  console.log('p2:', p2);
  console.log(content.substring(p2 - 50, p2 + 2500));
} else {
  console.log('pos:', pos);
  console.log(content.substring(pos - 50, pos + 2500));
}
