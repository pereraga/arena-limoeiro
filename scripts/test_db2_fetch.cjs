const https = require('https');

const url = 'https://aukrcnhuyultkjqsgvea.supabase.co/rest/v1/bookings?select=*&order=date.asc';
const key = 'sb_publishable_fbvIo7C-gfP0pKRdvJcPIg_GfrizeAi';

const req = https.get(url, {
  headers: {
    apikey: key,
    Authorization: 'Bearer ' + key,
    Accept: 'application/json'
  }
}, res => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    try {
      const list = JSON.parse(data);
      console.log('Total bookings in DB2:', list.length);
      const day18 = list.filter(b => b.date === '2026-11-18');
      console.log('Bookings for 2026-11-18 in DB2:', day18.length);
      day18.forEach(b => {
        console.log(`- ${b.id}: ${b.customer_name} (${b.start_time}-${b.end_time}) type=${b.booking_type} status=${b.status}`);
      });
    } catch(e) {
      console.error(e);
    }
  });
});
