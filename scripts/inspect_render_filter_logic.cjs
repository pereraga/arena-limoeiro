const fs = require('fs');
const path = require('path');

const targetDir = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system';
const adminPath = path.join(targetDir, 'public/admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const script = `
// Let's inspect where getMatchesForDate filters:
`;
const lines = content.split('\n');
for (let i = 10180; i < 10200; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
