const fs = require('fs');
const path = require('path');

const targetDir = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system';
const adminPath = path.join(targetDir, 'public/admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const script = `
// Let's inspect line 7100 to 7136 in public/admin.html:
`;
const lines = content.split('\n');
for (let i = 7100; i < 7138; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
