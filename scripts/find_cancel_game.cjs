const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

let idx = 0;
while ((idx = content.indexOf('cancelGame', idx)) !== -1) {
  console.log('Match cancelGame at', idx);
  console.log(content.substring(idx - 40, idx + 200));
  idx += 'cancelGame'.length;
}
