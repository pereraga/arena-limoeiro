const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

let idx = 0;
while ((idx = content.indexOf('setupArenaRealtimeSync', idx)) !== -1) {
  console.log('Match setupArenaRealtimeSync at', idx);
  console.log(content.substring(idx - 60, idx + 120));
  idx += 'setupArenaRealtimeSync'.length;
}
