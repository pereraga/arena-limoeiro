const fs = require('fs');
const path = require('path');

const targetDir = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system';
const adminPath = path.join(targetDir, 'public/admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const lines = content.split('\n');
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('function renderMovementMatches') || lines[i].includes('window.renderMovementMatches')) {
    console.log(`Found renderMovementMatches at line ${i+1}`);
    for (let j = i; j < Math.min(lines.length, i + 90); j++) {
      console.log(`${j+1}: ${lines[j]}`);
    }
    break;
  }
}
