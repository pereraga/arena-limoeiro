const fs = require('fs');
const path = require('path');
const p = path.join(__dirname, 'build_both_apks.cjs');
let b = fs.readFileSync(p, 'utf8');
b = b.replace(/versionCode\s+\d+/g, 'versionCode 585');
b = b.replace(/versionName\s+"[^"]+"/g, 'versionName "5.8.5"');
b = b.replace(/v5\.8\.\d+/g, 'v5.8.5');
fs.writeFileSync(p, b, 'utf8');
console.log('Updated build_both_apks.cjs to v5.8.5');
