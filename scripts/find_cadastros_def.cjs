const fs = require('fs');
const path = require('path');

const targetDir = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system';
const adminPath = path.join(targetDir, 'public/admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const regex = /(function\s+renderCadastrosBookingsList[^{]*\{|renderCadastrosBookingsList\s*=\s*function[^{]*\{)/g;
let m;
while ((m = regex.exec(content)) !== null) {
  const lineNum = content.slice(0, m.index).split('\n').length;
  console.log(`Found at line ${lineNum}: ${m[0]}`);
}
