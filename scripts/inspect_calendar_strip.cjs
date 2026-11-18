const fs = require('fs');
const path = require('path');

const targetDir = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system';
const adminPath = path.join(targetDir, 'public/admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const lines = content.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('window.renderMovementCalendarStrip =') || line.includes('function renderMovementCalendarStrip(') || line.includes('window.updateMovementCalendarStrip =')) {
    console.log(`Line ${idx + 1}: ${line}`);
    for (let j = idx; j < idx + 35 && j < lines.length; j++) {
      console.log(`${j+1}: ${lines[j]}`);
    }
  }
});
