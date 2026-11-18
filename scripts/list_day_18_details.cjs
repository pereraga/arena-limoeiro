const https = require('https');

const db = {
  url: 'https://aukrcnhuyultkjqsgvea.supabase.co/rest/v1/bookings?select=*&date=eq.2026-11-18',
  key: 'sb_publishable_fbvIo7C-gfP0pKRdvJcPIg_GfrizeAi'
};

const req = https.get(db.url, {
  headers: {
    'apikey': db.key,
    'Authorization': `Bearer ${db.key}`
  }
}, res => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    const list = JSON.parse(data);
    console.log(`Found ${list.length} rows for 2026-11-18:`);
    list.forEach(item => {
      console.log(`- [${item.id}] ${item.customer_name} | Type: ${item.booking_type} | Court: ${item.court_id} | Time: ${item.start_time}-${item.end_time}`);
    });
  });
});
