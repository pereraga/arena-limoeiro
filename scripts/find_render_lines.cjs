const fs = require('fs');
const path = require('path');

const targetDir = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system';
const adminPath = path.join(targetDir, 'public/admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const lines = content.split('\n');
const found = [];
lines.forEach((line, idx) => {
  if (line.includes('function renderMovementMatches') || line.includes('window.renderMovementMatches =')) {
    found.push(idx + 1);
  }
});
console.log('Lines defining renderMovementMatches:', found);
found.forEach(lineNum => {
  console.log(`=== Context at line ${lineNum} ===`);
  for (let i = lineNum - 2; i < lineNum + 40 && i < lines.length; i++) {
    console.log(`${i+1}: ${lines[i]}`);
  }
});
