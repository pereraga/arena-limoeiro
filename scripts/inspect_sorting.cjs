const fs = require('fs');
const path = require('path');

const targetDir = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system';
const adminPath = path.join(targetDir, 'public/admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const script = `
// Let's inspect where Liz Martins Souza is placed in matches when getMatchesForDate('2026-11-18') runs:
// In DB:
// b = {
//   id: 'ARENA-B8720',
//   court_id: 'court-society-1',
//   date: '2026-11-18',
//   start_time: '08:00',
//   end_time: '09:00',
//   time: '08:00 às 09:00',
//   duration: 60,
//   customer_name: 'Liz Martins Souza',
//   customer_phone: '81987654321',
//   total_price: 95,
//   status: 'confirmed',
//   booking_type: 'avulso',
//   payment_method: 'pix',
//   product_cart: {},
//   observation: 'Reserva Balcão Direta'
// }
console.log('Testing Liz Martins Souza placement in matches...');
`;
console.log('Inspecting getMatchesForDate order and sorting...');
const lines = content.split('\n');
for (let i = 7170; i < 7180; i++) {
  console.log(`${i+1}: ${lines[i]}`);
}
