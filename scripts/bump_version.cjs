const fs = require('fs');
let b = fs.readFileSync('scripts/build_both_apks.cjs', 'utf8');
b = b.replace(/versionCode\s+\d+/g, 'versionCode 584');
b = b.replace(/versionName\s+"[^"]+"/g, 'versionName "5.8.4"');
b = b.replace(/v5\.8\.\d+/g, 'v5.8.4');
fs.writeFileSync('scripts/build_both_apks.cjs', b, 'utf8');
console.log('Updated build_both_apks.cjs to v5.8.4');
