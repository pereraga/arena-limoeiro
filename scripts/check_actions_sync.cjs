const fs = require('fs');
const path = require('path');

const adminPath = path.join(__dirname, '..', 'public', 'admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const actions = ['handleGameMainAction', 'openFinishGame', 'openNoShow', 'cancelGame'];
actions.forEach(act => {
  const idx = content.indexOf(act);
  console.log('Action:', act, 'at', idx);
  if (idx !== -1) {
    const chunk = content.substring(idx, idx + 800);
    console.log('  Calls syncBookingToCloud:', chunk.includes('syncBookingToCloud'));
  }
});
