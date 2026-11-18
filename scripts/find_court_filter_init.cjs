const fs = require('fs');
const path = require('path');

const targetDir = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system';
const adminPath = path.join(targetDir, 'public/admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const lines = content.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('window.adminGameState.selectedCourt') || (line.includes('movementFilterCourt') && line.includes('='))) {
    console.log(`Line ${idx + 1}: ${line.trim()}`);
  }
});
