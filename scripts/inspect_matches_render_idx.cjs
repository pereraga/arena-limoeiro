const fs = require('fs');
const path = require('path');

const targetDir = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system';
const adminPath = path.join(targetDir, 'public/admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const script = `
// Let's inspect line 10250-10270 in public/admin.html:
// container.innerHTML = matches.map((m, idx) => renderMatchCardHtml(m, idx === 0)).join('');
`;
const lines = content.split('\n');
for (let i = 10250; i < 10275; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
