const fs = require('fs');
const path = require('path');

const targetDir = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system';
const adminPath = path.join(targetDir, 'public/admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const script = `
// Let's inspect what happens to a past booking or today's booking when curM > eM:
`;
// Let's check lines 8490-8535 in admin.html:
const lines = content.split('\n');
for (let i = 8485; i < 8535; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
