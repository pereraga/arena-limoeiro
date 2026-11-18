const fs = require('fs');
const path = require('path');

const targetDir = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system';
const adminPath = path.join(targetDir, 'public/admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const script = `
// Let's inspect getMatchesForDate('2026-11-18') for court-society-1
`;
const lines = content.split('\n');
for (let i = 7050; i < 7090; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
