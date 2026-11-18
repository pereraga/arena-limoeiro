const fs = require('fs');
const path = require('path');

const targetDir = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system';
const adminPath = path.join(targetDir, 'public/admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const lines = content.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('window.adminGameState.bookings') || line.includes('window.adminGameState.monthlyMembers')) {
    if (line.includes('=')) {
      console.log(`Line ${idx + 1}: ${line.trim()}`);
    }
  }
});
