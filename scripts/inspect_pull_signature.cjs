const fs = require('fs');
const path = require('path');

const targetDir = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system';
const adminPath = path.join(targetDir, 'public/admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const script = `
// Let's inspect line 6978 to 6985 in public/admin.html:
`;
const lines = content.split('\n');
for (let i = 6970; i < 7010; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
