const fs = require('fs');
const path = require('path');

const targetDir = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system';
const adminPath = path.join(targetDir, 'public/admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const script = `
// Test court-society-1 mapping in getCourtById:
`;
const lines = content.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('function getCourtById') || line.includes('window.getCourtById')) {
    console.log(`Line ${idx + 1}: ${line}`);
    for (let j = idx; j < idx + 35 && j < lines.length; j++) {
      console.log(`${j+1}: ${lines[j]}`);
    }
  }
});
