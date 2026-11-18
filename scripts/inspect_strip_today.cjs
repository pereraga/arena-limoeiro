const fs = require('fs');
const path = require('path');

const targetDir = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system';
const adminPath = path.join(targetDir, 'public/admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const script = `
// Let's inspect line 9920-9960 in admin.html:
`;
const lines = content.split('\n');
for (let i = 9920; i < 9965; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
