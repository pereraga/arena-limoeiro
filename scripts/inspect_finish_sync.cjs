const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

console.log('--- Around 441500 ---');
console.log(content.substring(441144, 442500));

console.log('--- Around 454000 ---');
console.log(content.substring(453400, 455000));
