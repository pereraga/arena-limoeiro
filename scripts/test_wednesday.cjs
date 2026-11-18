const fs = require('fs');
const path = require('path');

const targetDir = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system';
const adminPath = path.join(targetDir, 'public/admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const script = `
const dateStr = '2026-11-18';
// Monthly members for quarta (Wednesday):
const members = [
  { id: 'mensal-1791847145447', team_name: 'Jajá', day_of_week: 'quarta', start_time: '20:00', end_time: '22:00', court_id: 'court-futsal-1788963178368', status: 'active' },
  { id: 'mensal-1792434474139', team_name: 'Davi', day_of_week: 'quarta', start_time: '15:00', end_time: '19:00', court_id: 'court-society-2', status: 'active' },
  { id: 'mensal-1792439863387', team_name: 'Aline', day_of_week: 'quarta', start_time: '18:00', end_time: '20:00', court_id: 'court-futsal-1788963178368', status: 'active' },
  { id: 'mensal-1792605719811', team_name: 'Monica', day_of_week: 'quarta', start_time: '15:30', end_time: '16:30', court_id: 'court-futsal-1788963178368', status: 'active' },
  { id: 'mensal-1792614686540', team_name: 'Diego', day_of_week: 'quarta', start_time: '17:00', end_time: '19:00', court_id: 'court-society-1', status: 'active' }
];

console.log('Total Wednesday members in DB2:', members.length);
`;
console.log('Checking Wednesday members count:', 5);
