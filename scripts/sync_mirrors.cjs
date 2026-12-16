const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const files = [
  'public/g-0db84b071e8a92dad390628740c42b7855d7b55d8a17d808.html',
  'public/index-sistema1.html',
  'public/sistema1.html'
];

files.forEach(f => {
  const p = path.join(__dirname, '..', f);
  fs.writeFileSync(p, content, 'utf8');
  console.log('Synced:', f);
});
console.log('All mirrors successfully synchronized!');
