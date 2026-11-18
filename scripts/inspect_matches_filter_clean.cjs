const fs = require('fs');
const path = require('path');

const targetDir = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system';
const adminPath = path.join(targetDir, 'public/admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const script = `
// Let's inspect getMatchesForDate('2026-11-18') logic
const dtStr = '2026-11-18';
`;

// Let's inspect where matches are filtered or where Liz Martins Souza might be removed or not displayed
const lines = content.split('\n');
for (let i = 7140; i < 7180; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
