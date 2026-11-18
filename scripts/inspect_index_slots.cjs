const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '..', 'public', 'index.html');
const content = fs.readFileSync(indexPath, 'utf8');

console.log(content.substring(53800, 55500));
