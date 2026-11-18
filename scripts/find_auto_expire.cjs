const fs = require('fs');
const path = require('path');

const targetDir = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system';
const adminPath = path.join(targetDir, 'public/admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const script = `
const dateStr = '2026-11-18';
// Load from file or test DB logic
console.log('Testing...');
`;

// Let's inspect where checkAndAutoExpireMatches is defined
const lines = content.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('checkAndAutoExpireMatches') || line.includes('checkAndAutoStartMatches')) {
    console.log(`${idx + 1}: ${line.trim()}`);
  }
});
