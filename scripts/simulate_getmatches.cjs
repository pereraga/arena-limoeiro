const fs = require('fs');
const path = require('path');

const targetDir = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system';
const adminPath = path.join(targetDir, 'public/admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

// Simulate getMatchesForDate('2026-11-18') using DB data
const script = `
const fs = require('fs');
const path = require('path');

// We have the live bookings from DB:
// ARENA-B8720: Liz Martins Souza, court-society-1, start_time: 08:00, end_time: 09:00, date: 2026-11-18, status: confirmed
console.log('Testing booking mapping...');
`;
console.log('Searching for how bookings are mapped into matches in getMatchesForDate...');
const lines = content.split('\n');
for (let i = 7080; i < 7145; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
