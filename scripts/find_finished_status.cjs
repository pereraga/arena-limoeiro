const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

let idx = 0;
while ((idx = content.indexOf(".status = 'finished'", idx)) !== -1) {
  console.log('Match status = finished at', idx);
  console.log(content.substring(idx - 100, idx + 400));
  idx += ".status = 'finished'".length;
}
