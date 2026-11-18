const fs = require('fs');
const path = require('path');

const targetDir = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system';
const adminPath = path.join(targetDir, 'public/admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const script = `
// Let's inspect line 12850-12880:
// const newBooking = { ... };
// window.adminGameState.bookings.unshift(newBooking);
// if (typeof window.syncBookingToCloud === 'function') { window.syncBookingToCloud(newBooking, 'upsert'); }
// if (window.adminGameState.selectedDate !== date) { window.selectMovementDay(date); } else { renderMovementMatches(); }
`;
console.log('Tested');
