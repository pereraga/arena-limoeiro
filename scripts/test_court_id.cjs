const fs = require('fs');
const path = require('path');

const targetDir = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system';
const adminPath = path.join(targetDir, 'public/admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const script = `
// Let's test the exact matching line 7099 in public/admin.html:
// const existing = matches.find(m => String(m.id) === String(b.id) || (m.isMensalista && (String(m.id) === 'monthly-' + b.id || (m.court_id === court.id && m.start_time === startT))));
`;

const courtObj = { id: 'fut5', name: 'FUT 5 – SOCCER 5' }; // from court-society-1!
// Wait! What does getCourtById('court-society-1') return?!
// In admin.html:
// if (clean === 'court-society-1' || clean === 'fut5' ...) return ADMIN_COURTS[0];
// ADMIN_COURTS[0].id is 'fut5'!
console.log('court.id for court-society-1 is:', 'fut5');
