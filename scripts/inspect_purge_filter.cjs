const fs = require('fs');
const path = require('path');

const targetDir = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system';
const adminPath = path.join(targetDir, 'public/admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const script = `
// Let's check lines 6620-6648 in admin.html:
`;
const lines = content.split('\n');
for (let i = 6620; i < 6650; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
