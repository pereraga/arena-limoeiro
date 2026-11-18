const fs = require('fs');
const path = require('path');

const targetDir = 'C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system';
const adminPath = path.join(targetDir, 'public/admin.html');
const content = fs.readFileSync(adminPath, 'utf8');

const script = `
const ADMIN_COURTS = [
  { id: 'fut5', name: 'FUT 5 – SOCCER 5' },
  { id: 'fut6', name: 'FUT 6 – SOCCER 6' },
  { id: 'fut7', name: 'FUT 7 – SOCCER 7' },
  { id: 'futmesa', name: 'FOOT TABLE – FUTMESA' },
  { id: 'areia', name: 'AREIA – BEACH SPORTS' },
  { id: 'society', name: 'QUADRA – ARENA CENTRAL' }
];

function getCourtById(cId) {
  if (!cId) return ADMIN_COURTS[0];
  const clean = String(cId).toLowerCase();
  if (clean === 'court-society-1' || clean === 'fut5' || clean.includes('fut 5') || clean.includes('fut5') || clean.includes('soccer 5') || clean.includes('soccer-5')) return ADMIN_COURTS[0];
  if (clean === 'court-society-2' || clean === 'fut6' || clean.includes('fut 6') || clean.includes('fut6') || clean.includes('soccer 6') || clean.includes('soccer-6')) return ADMIN_COURTS[1];
  if (clean === 'court-beach-1' || clean === 'fut7' || clean.includes('fut 7') || clean.includes('fut7') || clean.includes('soccer 7') || clean.includes('soccer-7')) return ADMIN_COURTS[2];
  if (clean === 'court-esportes-de-quadra-1788962671043' || clean === 'futmesa' || clean.includes('futmesa') || clean.includes('foot-table') || clean.includes('foottable') || clean.includes('esportes-de-quadra')) return ADMIN_COURTS[3];
  if (clean === 'court-beach-2' || clean === 'areia' || clean.includes('areia') || clean.includes('sand court') || clean.includes('beach-2')) return ADMIN_COURTS[4];
  if (clean === 'court-futsal-1788963178368' || clean === 'society' || clean.includes('futsal') || clean.includes('quadra society') || clean.includes('arena central')) return ADMIN_COURTS[5];
  return ADMIN_COURTS.find(c => c.id === cId) || ADMIN_COURTS[0];
}

// 5 monthly members from DB2:
const monthlyMembers = [
  { id: 'mensal-1791847145447', team_name: 'Jajá', day_of_week: 'quarta', start_time: '20:00', end_time: '22:00', court_id: 'court-futsal-1788963178368', status: 'active' },
  { id: 'mensal-1792434474139', team_name: 'Davi', day_of_week: 'quarta', start_time: '15:00', end_time: '19:00', court_id: 'court-society-2', status: 'active' },
  { id: 'mensal-1792439863387', team_name: 'Aline', day_of_week: 'quarta', start_time: '18:00', end_time: '20:00', court_id: 'court-futsal-1788963178368', status: 'active' },
  { id: 'mensal-1792605719811', team_name: 'Monica', day_of_week: 'quarta', start_time: '15:30', end_time: '16:30', court_id: 'court-futsal-1788963178368', status: 'active' },
  { id: 'mensal-1792614686540', team_name: 'Diego', day_of_week: 'quarta', start_time: '17:00', end_time: '19:00', court_id: 'court-society-1', status: 'active' }
];

// 6 bookings from DB2:
const bookings = [
  { id: 'ARENA-8814', customer_name: 'Monica', booking_type: 'mensalista', court_id: 'court-futsal-1788963178368', date: '2026-11-18', start_time: '15:30', end_time: '16:30', status: 'confirmed' },
  { id: 'ARENA-3413', customer_name: 'Diego', booking_type: 'mensalista', court_id: 'court-society-1', date: '2026-11-18', start_time: '17:00', end_time: '19:00', status: 'confirmed' },
  { id: 'ARENA-1545', customer_name: 'Davi', booking_type: 'mensalista', court_id: 'court-society-2', date: '2026-11-18', start_time: '15:00', end_time: '19:00', status: 'confirmed' },
  { id: 'ARENA-4221', customer_name: 'Jajá', booking_type: 'mensalista', court_id: 'court-futsal-1788963178368', date: '2026-11-18', start_time: '20:00', end_time: '22:00', status: 'confirmed' },
  { id: 'ARENA-B8720', customer_name: 'Liz Martins Souza', booking_type: 'avulso', court_id: 'court-society-1', date: '2026-11-18', start_time: '08:00', end_time: '09:00', status: 'confirmed' },
  { id: 'ARENA-4384', customer_name: 'Aline', booking_type: 'mensalista', court_id: 'court-futsal-1788963178368', date: '2026-11-18', start_time: '18:00', end_time: '20:00', status: 'confirmed' }
];

const dateStr = '2026-11-18';
const [y, m, d] = dateStr.split('-');
const dt = new Date(Number(y), Number(m) - 1, Number(d), 12, 0, 0);
const dayOfWeekMap = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
const currentDayOfWeek = dayOfWeekMap[dt.getDay()];
const isPast = false;
const defaultPastStatus = 'confirmed';

let matches = [];

monthlyMembers.forEach(mem => {
  const mDay = (mem.day_of_week || '').toLowerCase();
  if (mDay === currentDayOfWeek) {
    const startT = mem.start_time;
    const endT = mem.end_time;
    const court = getCourtById(mem.court_id);
    matches.push({
      id: 'monthly-' + mem.id,
      court_id: court.id,
      court_name: court.name,
      date: dateStr,
      customer_name: mem.team_name,
      start_time: startT,
      end_time: endT,
      time: startT + ' às ' + endT,
      isMensalista: true,
      status: 'confirmed'
    });
  }
});

bookings.forEach(b => {
  if (b.date === dateStr) {
    const court = getCourtById(b.court_id);
    const startT = b.start_time;
    const endT = b.end_time;
    const existing = matches.find(m => String(m.id) === String(b.id) || (m.isMensalista && (String(m.id) === 'monthly-' + b.id || (m.court_id === court.id && m.start_time === startT))));
    if (existing) {
      existing.customer_name = b.customer_name;
    } else {
      matches.push({
        id: b.id,
        court_id: court.id,
        court_name: court.name,
        date: dateStr,
        customer_name: b.customer_name,
        start_time: startT,
        end_time: endT,
        time: startT + ' às ' + endT,
        isMensalista: b.booking_type === 'mensalista',
        status: b.status
      });
    }
  }
});

matches.sort((a, b) => (a.start_time || '').localeCompare(b.start_time || ''));
console.log('Result matches:');
matches.forEach(m => console.log(m.start_time, m.customer_name, m.court_name, m.isMensalista ? 'Mensalista' : 'Avulso'));
`;

fs.writeFileSync('C:/Users/PC/.gemini/antigravity/scratch/arena-booking-system/scripts/run_sim.js', script);
