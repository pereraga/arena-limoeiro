const fs = require('fs');
const path = require('path');

const targetDir = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system';
const adminPath = path.join(targetDir, 'public/admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const lines = content.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('15:00 até 19:00') || line.includes('Davi') && line.includes('15:00')) {
    console.log(`Line ${idx + 1}: ${line}`);
  }
});
