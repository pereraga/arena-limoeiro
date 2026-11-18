const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const idx = content.indexOf('window.applyNoShow = async');
console.log(content.substring(idx + 1800, idx + 3200));
