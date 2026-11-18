const https = require('https');

const dbs = [
  {
    name: 'DB1',
    url: 'https://brmclyukjfijommbxhks.supabase.co/rest/v1/bookings?select=*&order=date.asc',
    key: 'sb_publishable__bNeBgn98phx-HCEAF1WLA_2L6XD-F7'
  },
  {
    name: 'DB2',
    url: 'https://aukrcnhuyultkjqsgvea.supabase.co/rest/v1/bookings?select=*&order=date.asc',
    key: 'sb_publishable_fbvIo7C-gfP0pKRdvJcPIg_GfrizeAi'
  }
];

function fetchDb(db) {
  return new Promise((resolve, reject) => {
    const req = https.get(db.url, {
      headers: {
        'apikey': db.key,
        'Authorization': `Bearer ${db.key}`
      }
    }, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ name: db.name, items: JSON.parse(data) });
        } catch(e) {
          resolve({ name: db.name, error: e.message });
        }
      });
    });
    req.on('error', reject);
  });
}

async function run() {
  const [r1, r2] = await Promise.all(dbs.map(fetchDb));
  console.log(`DB1 bookings count: ${r1.items ? r1.items.length : 0}`);
  console.log(`DB2 bookings count: ${r2.items ? r2.items.length : 0}`);

  const hasInDB1 = r1.items ? r1.items.some(b => b.id === 'ARENA-B8720') : false;
  const hasInDB2 = r2.items ? r2.items.some(b => b.id === 'ARENA-B8720') : false;
  console.log('ARENA-B8720 in DB1:', hasInDB1);
  console.log('ARENA-B8720 in DB2:', hasInDB2);
}

run();
