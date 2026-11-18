const fs = require('fs');
const path = require('path');

const targetDir = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system';
const adminPath = path.join(targetDir, 'public/admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const script = `
// Let's inspect where directBookingModal handles onsubmit or button save:
`;
const lines = content.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('handleSaveDirectBooking') || line.includes('saveDirectBooking')) {
    console.log(`Line ${idx + 1}: ${line}`);
  }
});
