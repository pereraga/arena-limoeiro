const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '..', 'public', 'index.html');
const content = fs.readFileSync(indexPath, 'utf8');

// Find supabase usages in index.html
let idx = 0;
while ((idx = content.indexOf('supabase', idx)) !== -1) {
  console.log('--- Match supabase at', idx, '---');
  console.log(content.substring(idx - 100, idx + 250));
  idx += 'supabase'.length;
}
