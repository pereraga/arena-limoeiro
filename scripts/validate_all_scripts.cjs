const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const html = fs.readFileSync(adminPath, 'utf8');

const scriptRegex = /<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/gi;
let match;
let count = 0;
let errors = 0;
while ((match = scriptRegex.exec(html)) !== null) {
  count++;
  const code = match[1];
  try {
    new Function(code);
    console.log(`Script tag ${count}: syntax OK`);
  } catch(e) {
    errors++;
    console.error(`Script tag ${count}: ERROR ${e.message}`);
  }
}

if (errors === 0) {
  console.log(`\n🎉 ALL ${count} SCRIPT TAGS HAVE VALID JAVASCRIPT SYNTAX!`);
} else {
  console.error(`\n❌ Found ${errors} syntax errors!`);
  process.exit(1);
}
