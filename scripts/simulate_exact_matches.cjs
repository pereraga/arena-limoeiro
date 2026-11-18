const fs = require('fs');
const path = require('path');

const targetDir = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system';
const adminPath = path.join(targetDir, 'public/admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

// In Node, we can simulate getMatchesForDate('2026-11-18') exactly as admin.html runs it:
const mockGameState = {
  selectedDate: '2026-11-18',
  bookings: [
    { id: 'ARENA-8814', customer_name: 'Monica', booking_type: 'mensalista', court_id: 'court-futsal-1788963178368', date: '2026-11-18', start_time: '15:30', end_time: '16:30', status: 'confirmed' },
    { id: 'ARENA-3413', customer_name: 'Diego', booking_type: 'mensalista', court_id: 'court-society-1', date: '2026-11-18', start_time: '17:00', end_time: '19:00', status: 'confirmed' },
    { id: 'ARENA-1545', customer_name: 'Davi', booking_type: 'mensalista', court_id: 'court-society-2', date: '2026-11-18', start_time: '15:00', end_time: '19:00', status: 'confirmed' },
    { id: 'ARENA-4221', customer_name: 'Jajá', booking_type: 'mensalista', court_id: 'court-futsal-1788963178368', date: '2026-11-18', start_time: '20:00', end_time: '22:00', status: 'confirmed' },
    { id: 'ARENA-B8720', customer_name: 'Liz Martins Souza', booking_type: 'avulso', court_id: 'court-society-1', date: '2026-11-18', start_time: '08:00', end_time: '09:00', status: 'confirmed' },
    { id: 'ARENA-4384', customer_name: 'Aline', booking_type: 'mensalista', court_id: 'court-futsal-1788963178368', date: '2026-11-18', start_time: '18:00', end_time: '20:00', status: 'confirmed' }
  ],
  monthlyMembers: [
    { id: 'mensal-1791847145447', team_name: 'Jajá', day_of_week: 'quarta', start_time: '20:00', end_time: '22:00', court_id: 'court-futsal-1788963178368', status: 'active' },
    { id: 'mensal-1792434474139', team_name: 'Davi', day_of_week: 'quarta', start_time: '15:00', end_time: '19:00', court_id: 'court-society-2', status: 'active' },
    { id: 'mensal-1792439863387', team_name: 'Aline', day_of_week: 'quarta', start_time: '18:00', end_time: '20:00', court_id: 'court-futsal-1788963178368', status: 'active' },
    { id: 'mensal-1792605719811', team_name: 'Monica', day_of_week: 'quarta', start_time: '15:30', end_time: '16:30', court_id: 'court-futsal-1788963178368', status: 'active' },
    { id: 'mensal-1792614686540', team_name: 'Diego', day_of_week: 'quarta', start_time: '17:00', end_time: '19:00', court_id: 'court-society-1', status: 'active' }
  ]
};

// Test getMatchesForDate simulation
const dateStr = '2026-11-18';
const [y, m, d] = dateStr.split('-');
const dt = new Date(Number(y), Number(m) - 1, Number(d), 12, 0, 0);
const dayOfWeekMap = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
const currentDayOfWeek = dayOfWeekMap[dt.getDay()];

let matches = [];
mockGameState.monthlyMembers.forEach(mem => {
  const mDay = (mem.day_of_week || '').toLowerCase();
  if (mDay === currentDayOfWeek) {
    matches.push({
      id: 'monthly-' + mem.id,
      customer_name: mem.team_name,
      court_id: mem.court_id,
      start_time: mem.start_time,
      end_time: mem.end_time,
      date: dateStr,
      isMensalista: true
    });
  }
});

console.log('Matches after monthly:', matches.map(x => x.customer_name));

mockGameState.bookings.forEach(b => {
  if (b.date === dateStr) {
    const existing = matches.find(m => String(m.id) === String(b.id) || (m.isMensalista && (String(m.id) === 'monthly-' + b.id || (m.court_id === b.court_id && m.start_time === b.start_time))));
    if (existing) {
      existing.customer_name = b.customer_name;
      console.log('Overrode existing monthly:', b.customer_name);
    } else {
      matches.push({
        id: b.id,
        customer_name: b.customer_name,
        court_id: b.court_id,
        start_time: b.start_time,
        end_time: b.end_time,
        date: dateStr,
        isMensalista: false
      });
      console.log('Added new booking:', b.customer_name);
    }
  }
});

matches.sort((a, b) => (a.start_time || '').localeCompare(b.start_time || ''));
console.log('Final sorted matches for 2026-11-18:', matches.map(x => `[${x.start_time}] ${x.customer_name} (${x.id})`));
